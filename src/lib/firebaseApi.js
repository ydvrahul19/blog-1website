import { initializeApp } from 'firebase/app'
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup,
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  updateProfile, sendPasswordResetEmail, sendEmailVerification, signOut,
  RecaptchaVerifier, linkWithPhoneNumber,
} from 'firebase/auth'
import {
  getFirestore, collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, deleteDoc,
  query, where, serverTimestamp,
} from 'firebase/firestore'
import { needsPhoneVerification } from './countries'

export function firebaseApi() {
  const app = initializeApp({
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  })
  const auth = getAuth(app)
  const db = getFirestore(app)
  const posts = collection(db, 'posts')
  const listeners = new Set()

  // The app-level user: adds "needsPhone" (phone code still pending) to the Firebase user.
  async function toUser(u, name) {
    if (!u) return null
    let phone = '', phoneRequired = false
    if (u.emailVerified) {
      try {
        const profile = (await getDoc(doc(db, 'users', u.uid))).data()
        phone = profile?.phone || ''
        phoneRequired = !!profile?.phoneRequired
      } catch { /* offline: skip the phone step rather than lock the user out */ }
    }
    return {
      uid: u.uid, email: u.email, verified: u.emailVerified, phone,
      // Checked against the phone number linked to the Firebase account, not an editable flag.
      needsPhone: phoneRequired && !u.phoneNumber,
      name: name || u.displayName || u.email.split('@')[0],
    }
  }
  const emit = async (u, name) => { const user = await toUser(u, name); listeners.forEach((cb) => cb(user)) }

  const list = async (field, value) => {
    const snap = await getDocs(query(posts, where(field, '==', value)))
    // Sorted here so no composite index is needed. Add pagination as the blog grows.
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.createdAt - a.createdAt)
  }

  let verifier, confirmation

  return {
    onUser(cb) {
      listeners.add(cb)
      const stop = onAuthStateChanged(auth, async (u) => {
        // A token issued before verification still says "unverified" to the database rules.
        try {
          if (u?.emailVerified && !(await u.getIdTokenResult()).claims.email_verified) await u.getIdToken(true)
        } catch { /* offline: the SDK refreshes the token later */ }
        cb(await toUser(u))
      })
      return () => { listeners.delete(cb); stop() }
    },
    signInGoogle: () => signInWithPopup(auth, new GoogleAuthProvider()),
    signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),

    // p: { name, email, password, phone, country, state, heardFrom }
    async signUp(p) {
      const { user } = await createUserWithEmailAndPassword(auth, p.email, p.password)
      await updateProfile(user, { displayName: p.name })
      await setDoc(doc(db, 'users', user.uid), {
        fullName: p.name, email: p.email, phone: p.phone, country: p.country, state: p.state,
        heardFrom: p.heardFrom, phoneRequired: needsPhoneVerification(p.country),
        phoneVerified: false, createdAt: serverTimestamp(),
      })
      await emit(user, p.name)
      await sendEmailVerification(user)
    },

    resendVerification: () => sendEmailVerification(auth.currentUser),
    async checkVerified() {
      const user = auth.currentUser
      await user.reload()
      if (!user.emailVerified) return false
      await user.getIdToken(true)
      await emit(user)
      return true
    },

    /** Sends the 6-digit SMS code and links the phone to the signed-in account. */
    async sendPhoneCode(phone, containerId) {
      try {
        verifier ??= new RecaptchaVerifier(auth, containerId, { size: 'invisible' })
        confirmation = await linkWithPhoneNumber(auth.currentUser, phone, verifier)
      } catch (e) { verifier?.clear(); verifier = undefined; throw e }
    },
    async confirmPhoneCode(code) {
      if (!confirmation) throw Object.assign(new Error('code-expired'), { code: 'auth/code-expired' })
      await confirmation.confirm(code)
      const u = auth.currentUser
      await updateDoc(doc(db, 'users', u.uid), { phoneVerified: true })
      await emit(u)
    },

    resetPassword: (email) => sendPasswordResetEmail(auth, email),
    async signOut() { verifier?.clear(); verifier = undefined; confirmation = undefined; await signOut(auth) },

    listPublished: () => list('status', 'published'),
    listMine: (uid) => list('authorId', uid),
    async getPost(id) {
      const snap = await getDoc(doc(db, 'posts', id))
      return snap.exists() ? { id: snap.id, ...snap.data() } : null
    },
    async savePost(id, data) {
      if (id) { await updateDoc(doc(db, 'posts', id), data); return id }
      return (await addDoc(posts, data)).id
    },
    deletePost: (id) => deleteDoc(doc(db, 'posts', id)),
  }
}
