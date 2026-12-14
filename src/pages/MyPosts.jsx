import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import { useAuth } from '../auth'
import { api } from '../lib/api'
import { errorText, formatDate } from '../lib/utils'
import { Alert, EmptyState, Spinner } from '../components/ui'

export default function MyPosts() {
  const user = useAuth()
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.listMine(user.uid).then(setPosts).catch((e) => { setError(errorText(e)); setPosts([]) })
  }, [user.uid])

  async function remove(post) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return
    try {
      await api.deletePost(post.id)
      setPosts((all) => all.filter((p) => p.id !== post.id))
    } catch (e) { setError(errorText(e)) }
  }

  if (!posts) return <Spinner />
  return (
    <main className="container">
      <div className="page-head"><h1>My posts</h1></div>
      <Alert>{error}</Alert>
      {posts.map((p) => (
        <div className="row" key={p.id}>
          <div>
            <Link to={`/post/${p.id}`}><h3>{p.title}</h3></Link>
            <small><span className={`badge ${p.status}`}>{p.status}</span> {formatDate(p.updatedAt)}</small>
          </div>
          <Link className="icon-btn" to={`/edit/${p.id}`} aria-label="Edit" title="Edit"><Pencil size={17} /></Link>
          <button className="icon-btn danger" onClick={() => remove(p)} aria-label="Delete" title="Delete"><Trash2 size={17} /></button>
        </div>
      ))}
      {!error && posts.length === 0 && (
        <EmptyState title="Nothing here yet"><Link to="/write" className="btn primary">Start writing</Link></EmptyState>
      )}
    </main>
  )
}
