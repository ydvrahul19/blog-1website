import { useState } from 'react'
import { Feather, Eye, EyeOff } from 'lucide-react'
import { api, isDemo } from '../lib/api'
import { errorText } from '../lib/utils'
import { Alert } from '../components/ui'

export default function Login() {
  const [isSignUp, setSignUp] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPassword, setShow] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function run(action, success = '') {
    setError(''); setNotice(''); setBusy(true)
    try { await action(); setNotice(success) }
    catch (e) { setError(errorText(e)) }
    finally { setBusy(false) }
  }

  function submit(e) {
    e.preventDefault()
    if (!isSignUp) return run(() => api.signIn(form.email.trim(), form.password))

    if (form.name.trim().length < 2) return setError('Enter your name.')
    if (form.password.length < 8) return setError('Use a password with at least 8 characters.')
    run(() => api.signUp({ name: form.name.trim(), email: form.email.trim(), password: form.password }))
  }

  function forgot() {
    if (!form.email) return setError('Type your email first, then choose "Forgot password".')
    run(() => api.resetPassword(form.email.trim()), 'If that account exists, a reset link is on its way.')
  }

  const toggle = () => { setSignUp(!isSignUp); setError(''); setNotice('') }

  return (
    <div className="auth">
      <aside className="auth-hero">
        <div className="logo"><Feather size={24} /> Inkwell</div>
        <h1>Write something worth reading.</h1>
        <p>A simple, clean place to draft, publish and share your ideas.</p>
      </aside>

      <main className="auth-panel">
        <div className="auth-box">
          <h2>{isSignUp ? 'Create your account' : 'Welcome back'}</h2>

          <button className="btn google" disabled={busy} onClick={() => run(api.signInGoogle)}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#4285F4" /><text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">G</text></svg>
            Continue with Google
          </button>
          <div className="divider"><span>or use email</span></div>

          <form onSubmit={submit}>
            {isSignUp && (
              <label>Name
                <input value={form.name} onChange={set('name')} autoComplete="name" maxLength={80} />
              </label>
            )}
            <label>Email
              <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
            </label>

            <label>Password
              <span className="password">
                <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={set('password')}
                  autoComplete={isSignUp ? 'new-password' : 'current-password'} required />
                <button type="button" onClick={() => setShow(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>
            {!isSignUp && <button type="button" className="link forgot" onClick={forgot}>Forgot password?</button>}
            <Alert>{error}</Alert>
            <Alert kind="success">{notice}</Alert>
            <button className="btn primary wide" disabled={busy}>
              {busy ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}
            </button>
          </form>

          <p className="switch">
            {isSignUp ? 'Already have an account?' : 'New here?'}{' '}
            <button className="link" onClick={toggle}>{isSignUp ? 'Sign in' : 'Create an account'}</button>
          </p>
          {isDemo && <p className="hint">Demo mode: emails are not verified. Use a made-up password.</p>}
        </div>
      </main>
    </div>
  )
}
