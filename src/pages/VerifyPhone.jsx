import { useState } from 'react'
import { useAuth } from '../auth'
import { api } from '../lib/api'
import { errorText } from '../lib/utils'
import { Alert } from '../components/ui'

export default function VerifyPhone() {
  const user = useAuth()
  const [codeSent, setCodeSent] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('Email verified successfully.')
  const [busy, setBusy] = useState(false)

  async function run(action) {
    setError(''); setNotice(''); setBusy(true)
    try { await action() }
    catch (e) { setError(errorText(e)) }
    finally { setBusy(false) }
  }

  const send = () => run(async () => { await api.sendPhoneCode(user.phone, 'recaptcha'); setCodeSent(true) })
  const confirm = () => {
    if (!/^\d{6}$/.test(code)) return setError('Enter the 6-digit code.')
    run(() => api.confirmPhoneCode(code)) // on success the app moves on by itself
  }

  return (
    <main className="container narrow">
      <div className="empty">
        <h1>Verify your mobile</h1>
        <p>
          {codeSent ? 'Enter the 6-digit code sent to ' : 'We will send a 6-digit code to '}
          <strong>{user.phone}</strong>.
        </p>
        <Alert kind="success">{notice}</Alert>
        <Alert>{error}</Alert>
        {!codeSent ? (
          <button className="btn primary" disabled={busy || !user.phone} onClick={send}>{busy ? 'Sending…' : 'Send code'}</button>
        ) : (
          <>
            <input className="otp" inputMode="numeric" maxLength={6} autoComplete="one-time-code" placeholder="000000"
              value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} aria-label="6-digit code" />
            <button className="btn primary" disabled={busy} onClick={confirm}>{busy ? 'Verifying…' : 'Verify code'}</button>
            <button className="btn" disabled={busy} onClick={() => { setCodeSent(false); setCode(''); setError('') }}>Send a new code</button>
          </>
        )}
        <div id="recaptcha" />
        <button className="link" onClick={api.signOut}>Log out</button>
      </div>
    </main>
  )
}
