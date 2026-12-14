import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth'
import { api } from '../lib/api'
import { errorText } from '../lib/utils'
import { Alert } from '../components/ui'

export default function VerifyEmail() {
  const user = useAuth()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const timer = useRef()
  useEffect(() => () => clearInterval(timer.current), [])

  async function run(action) {
    setError(''); setNotice(''); setBusy(true)
    try { await action() }
    catch (e) { setError(errorText(e)) }
    finally { setBusy(false) }
  }

  const check = () => run(async () => {
    if (!(await api.checkVerified())) setError('Email is not verified yet. Open the link in your email, then try again.')
  })
  const resend = () => run(async () => {
    await api.resendVerification()
    setNotice('Verification email sent. Check your inbox and spam folder.')
    setCooldown(60)
    clearInterval(timer.current)
    timer.current = setInterval(() => setCooldown((v) => { if (v <= 1) clearInterval(timer.current); return v - 1 }), 1000)
  })

  return (
    <main className="container narrow">
      <div className="empty">
        <h1>Verify your email</h1>
        <p>We sent a verification link to <strong>{user.email}</strong>. Open it, then come back and click the button below.</p>
        <Alert>{error}</Alert>
        <Alert kind="success">{notice}</Alert>
        <button className="btn primary" disabled={busy} onClick={check}>{busy ? 'Checking…' : 'I have verified my email'}</button>
        <button className="btn" disabled={busy || cooldown > 0} onClick={resend}>
          {cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend verification email'}
        </button>
        <button className="link" onClick={api.signOut}>Wrong email? Use a different account</button>
      </div>
    </main>
  )
}
