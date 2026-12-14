import { initializeApp } from 'firebase/app'
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup,
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  updateProfile, sendPasswordResetEmail, sendEmailVerification, signOut,
} from 'firebase/auth'
import {
  getFirestore, collection, doc, getDoc, getDocs, addDoc, updateDoc, deleteDoc,
  query, where,
} from 'firebase/firestore'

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

  const toUser = (u, name) =>
    u && {
      uid: u.uid, email: u.email, verified: u.emailVerified,
      name: name || u.displayName || u.email.split('@')[0],
    }
  const emit = (u, name) => listeners.forEach((cb) => cb(toUser(u, name)))

  const list = async (field, value) => {
    const snap = await getDocs(query(posts, where(field, '==', value)))
    // Sorted here so no composite index is needed. Add pagination as the blog grows.
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.createdAt - a.createdAt)
  }

  return {
    onUser(cb) {
      listeners.add(cb)
      const stop = onAuthStateChanged(auth, async (u) => {
        // A token issued before verification still says "unverified" to the database rules.
        try {
          if (u?.emailVerified && !(await u.getIdTokenResult()).claims.email_verified) await u.getIdToken(true)
        } catch { /* offline: the SDK refreshes the token later */ }
        cb(toUser(u))
      })
      return () => { listeners.delete(cb); stop() }
    },
    signInGoogle: () => signInWithPopup(auth, new GoogleAuthProvider()),
    signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),

    async signUp({ name, email, password }) {
      const { user } = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(user, { displayName: name })
      emit(user, name)
      await sendEmailVerification(user)
    },

    resendVerification: () => sendEmailVerification(auth.currentUser),
    async checkVerified() {
      const user = auth.currentUser
      await user.reload()
      if (!user.emailVerified) return false
      await user.getIdToken(true)
      emit(user)
      return true
    },

    resetPassword: (email) => sendPasswordResetEmail(auth, email),
    signOut: () => signOut(auth),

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
