import { useState } from 'react'
import { Feather, Eye, EyeOff } from 'lucide-react'
import { api, isDemo } from '../lib/api'
import { errorText } from '../lib/utils'
import { COUNTRIES, STATES, SOURCES, needsPhoneVerification } from '../lib/countries'
import { Alert } from '../components/ui'

const empty = { name: '', email: '', country: '', state: '', phone: '', password: '', confirm: '', heardFrom: '' }

export default function Login() {
  const [isSignUp, setSignUp] = useState(false)
  const [form, setForm] = useState(empty)
  const [showPassword, setShow] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const country = COUNTRIES.find((c) => c.code === form.country)
  const states = STATES[form.country]

  async function run(action, success = '') {
    setError(''); setNotice(''); setBusy(true)
    try { await action(); setNotice(success) }
    catch (e) { setError(errorText(e)) }
    finally { setBusy(false) }
  }

  function submit(e) {
    e.preventDefault()
    if (!isSignUp) return run(() => api.signIn(form.email.trim(), form.password))

    const f = form
    if (f.name.trim().length < 2) return setError('Enter your full name.')
    if (!f.country) return setError('Select your country.')
    if (!f.state.trim()) return setError('Select or enter your state.')
    if (!/^[0-9\s-]{6,15}$/.test(f.phone)) return setError('Enter a valid phone number (digits only).')
    if (f.password.length < 8) return setError('Use a password with at least 8 characters.')
    if (f.password !== f.confirm) return setError('Passwords do not match.')
    if (!f.heardFrom) return setError('Tell us how you heard about us.')
    const digits = f.phone.replace(/\D/g, '').replace(/^0+/, '')
    run(() => api.signUp({
      name: f.name.trim(), email: f.email.trim(), password: f.password,
      country: f.country, state: f.state.trim(), heardFrom: f.heardFrom,
      phone: (country?.dial || '+') + digits,
    }))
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
        <div className={`auth-box ${isSignUp ? 'wide' : ''}`}>
          <h2>{isSignUp ? 'Create your account' : 'Welcome back'}</h2>

          <button className="btn google" disabled={busy} onClick={() => run(api.signInGoogle)}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#4285F4" /><text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">G</text></svg>
            Continue with Google
          </button>
          <div className="divider"><span>or use email</span></div>

          <form onSubmit={submit} noValidate={isSignUp}>
            {isSignUp && (
              <label>Full name
                <input value={form.name} onChange={set('name')} autoComplete="name" maxLength={80} />
              </label>
            )}
            <label>Email
              <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
            </label>

            {isSignUp && (
              <>
                <div className="two">
                  <label>Country
                    <select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value, state: '' })}>
                      <option value="" disabled>Select country</option>
                      {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                    </select>
                  </label>
                  <label>State
                    {states ? (
                      <select value={form.state} onChange={set('state')}>
                        <option value="" disabled>Select state</option>
                        {states.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    ) : (
                      <input value={form.state} onChange={set('state')} placeholder="State or region" />
                    )}
                  </label>
                </div>
                <label>Phone number
                  <span className="phone">
                    <span className="dial">{country?.dial || '+'}</span>
                    <input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel-national" placeholder="Phone number" />
                  </span>
                  {needsPhoneVerification(form.country) && <small className="hint-left">We will text a 6-digit code to verify this number.</small>}
                </label>
              </>
            )}

            <label>Password
              <span className="password">
                <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={set('password')}
                  autoComplete={isSignUp ? 'new-password' : 'current-password'} required />
                <button type="button" onClick={() => setShow(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>
            {isSignUp && (
              <label>Confirm password
                <input type={showPassword ? 'text' : 'password'} value={form.confirm} onChange={set('confirm')} autoComplete="new-password" />
              </label>
            )}
            {isSignUp && (
              <fieldset className="chips">
                <legend>How did you hear about us?</legend>
                <div className="chip-row">
                  {SOURCES.map((s) => (
                    <label key={s} className={`chip ${form.heardFrom === s ? 'on' : ''}`}>
                      <input type="radio" name="heardFrom" checked={form.heardFrom === s} onChange={() => setForm({ ...form, heardFrom: s })} />{s}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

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
          {isDemo && <p className="hint">Demo mode: emails and phones are not verified. Use a made-up password.</p>}
        </div>
      </main>
    </div>
  )
}
