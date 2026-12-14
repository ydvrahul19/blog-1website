import { useState } from 'react'
import { useAuth } from '../auth'
import { api } from '../lib/api'
import { errorText } from '../lib/utils'
import { Alert } from '../components/ui'

export default function VerifyEmail() {
  const user = useAuth()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  async function run(action) {
    setError(''); setNotice(''); setBusy(true)
    try { await action() }
    catch (e) { setError(errorText(e)) }
    finally { setBusy(false) }
  }

  const check = () => run(async () => {
    if (!(await api.checkVerified())) setError('Not verified yet. Open the link in the email, then try again.')
  })
  const resend = () => run(async () => {
    await api.resendVerification()
    setNotice('Sent. Check your inbox and spam folder.')
  })

  return (
    <main className="container narrow">
      <div className="empty">
        <h1>Verify your email</h1>
        <p>Open the verification link for <strong>{user.email}</strong> to continue. Check your spam folder too.</p>
        <Alert>{error}</Alert>
        <Alert kind="success">{notice}</Alert>
        <button className="btn primary" disabled={busy} onClick={check}>I have verified</button>
        <button className="btn" disabled={busy} onClick={resend}>Resend email</button>
        <button className="link" onClick={api.signOut}>Use a different email</button>
      </div>
    </main>
  )
}
