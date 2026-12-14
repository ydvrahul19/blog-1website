// Demo mode only: everything lives in localStorage. Not secure, not for real users.
const read = (k, fallback) => JSON.parse(localStorage.getItem(k)) ?? fallback
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v))
const listeners = new Set()
const setSession = (user) => { write('demo_session', user); listeners.forEach((cb) => cb(user)) }
const fail = (code) => { throw Object.assign(new Error(code), { code }) }
const hash = async (s) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))))
    .map((b) => b.toString(16).padStart(2, '0')).join('')
const newest = (a, b) => b.createdAt - a.createdAt

export const demoApi = {
  onUser(cb) {
    listeners.add(cb)
    cb(read('demo_session', null))
    return () => listeners.delete(cb)
  },
  async signInGoogle() { fail('demo/no-google') },
  async signIn(email, password) {
    const u = read('demo_users', []).find((x) => x.email === email.toLowerCase())
    if (!u || u.password !== (await hash(password))) fail('auth/invalid-credential')
    setSession({ uid: u.uid, email: u.email, name: u.name })
  },
  async signUp({ name, email, password }) {
    const users = read('demo_users', [])
    email = email.toLowerCase()
    if (users.some((x) => x.email === email)) fail('auth/email-already-in-use')
    const user = { uid: crypto.randomUUID(), email, name }
    write('demo_users', [...users, { ...user, password: await hash(password) }])
    setSession(user)
  },
  async sendPhoneCode() { fail('demo/no-phone') },
  async confirmPhoneCode() { fail('demo/no-phone') },
  async resetPassword() { fail('demo/no-reset') },
  async signOut() { setSession(null) },
  async listPublished() { return read('demo_posts', []).filter((p) => p.status === 'published').sort(newest) },
  async listMine(uid) { return read('demo_posts', []).filter((p) => p.authorId === uid).sort(newest) },
  async getPost(id) {
    const p = read('demo_posts', []).find((x) => x.id === id)
    const me = read('demo_session', null)
    return p && (p.status === 'published' || p.authorId === me?.uid) ? p : null
  },
  async savePost(id, data) {
    const posts = read('demo_posts', [])
    const postId = id || crypto.randomUUID()
    write('demo_posts', id ? posts.map((p) => (p.id === id ? { ...p, ...data } : p)) : [...posts, { id: postId, ...data }])
    return postId
  },
  async deletePost(id) { write('demo_posts', read('demo_posts', []).filter((p) => p.id !== id)) },
}
