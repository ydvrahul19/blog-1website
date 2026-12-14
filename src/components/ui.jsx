export const Spinner = () => <div className="spinner" role="status" aria-label="Loading" />

export const Alert = ({ children, kind = 'error' }) =>
  children ? <div className={`alert ${kind}`} role="alert">{children}</div> : null

export const Avatar = ({ name }) => (
  <span className="avatar" aria-hidden="true">{name?.[0]?.toUpperCase()}</span>
)

export const EmptyState = ({ title, children }) => (
  <div className="empty">
    <h3>{title}</h3>
    {children}
  </div>
)
