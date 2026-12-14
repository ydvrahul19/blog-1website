// One interface, two backends: Firebase when .env is filled in, otherwise a browser-only demo.
import { firebaseApi } from './firebaseApi'
import { demoApi } from './demoApi'

export const isDemo = !import.meta.env.VITE_FIREBASE_API_KEY
export const api = isDemo ? demoApi : firebaseApi()
