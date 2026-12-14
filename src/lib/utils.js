const messages = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/email-already-in-use': 'An account with this email already exists. Sign in instead.',
  'auth/weak-password': 'Use a password with at least 8 characters.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/popup-closed-by-user': 'Google sign-in was closed before it finished.',
  'auth/too-many-requests': 'Too many attempts. Wait a minute and try again.',
  'auth/unauthorized-domain': 'Add this domain under Firebase Authentication > Settings > Authorized domains.',
  'demo/no-google': 'Google sign-in needs Firebase. Add your keys to .env (see README).',
  'demo/no-reset': 'Password reset needs Firebase. Add your keys to .env (see README).',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
  'auth/invalid-phone-number': 'This phone number is not valid. Check the country and number.',
  'auth/invalid-verification-code': 'That code is incorrect. Check the SMS and try again.',
  'auth/code-expired': 'The code expired. Request a new one.',
  'auth/credential-already-in-use': 'This phone number is already used by another account.',
  'auth/provider-already-linked': 'A phone number is already verified on this account.',
  'auth/captcha-check-failed': 'Security check failed. Refresh the page and try again.',
  'auth/operation-not-allowed': 'SMS is not enabled for this region in Firebase yet.',
  'auth/quota-exceeded': 'SMS limit reached. Try again later.',
  'demo/no-phone': 'Phone verification needs Firebase. Add your keys to .env (see README).',
  'permission-denied': 'You do not have permission to do that.',
}
export const errorText = (e) => messages[e?.code] || 'Something went wrong. Please try again.'

export const formatDate = (ms) =>
  new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

// Walk the editor JSON and collect plain text, for excerpts and reading time.
export const plainText = (node) =>
  node.text ?? (node.content || []).map(plainText).join(node.type === 'paragraph' ? '' : ' ')

export const isWebUrl = (s) => /^https?:\/\/\S+$/i.test(s)
