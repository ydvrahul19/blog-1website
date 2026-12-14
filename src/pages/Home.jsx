import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { api } from '../lib/api'
import { errorText } from '../lib/utils'
import PostCard from '../components/PostCard'
import { Alert, EmptyState, Spinner } from '../components/ui'

export default function Home() {
  const [posts, setPosts] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.listPublished().then(setPosts).catch((e) => { setError(errorText(e)); setPosts([]) })
  }, [])

  if (!posts) return <Spinner />
  const q = search.trim().toLowerCase()
  const shown = posts.filter((p) => `${p.title} ${p.authorName} ${p.excerpt}`.toLowerCase().includes(q))

  return (
    <main className="container">
      <div className="page-head">
        <h1>Latest stories</h1>
        <label className="search">
          <Search size={16} />
          <input placeholder="Search posts" aria-label="Search posts" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>
      <Alert>{error}</Alert>
      {shown.map((p) => <PostCard key={p.id} post={p} />)}
      {!error && shown.length === 0 && (
        <EmptyState title={q ? 'No matching posts' : 'No posts yet'}>
          {!q && <Link to="/write" className="btn primary">Write the first one</Link>}
        </EmptyState>
      )}
    </main>
  )
}
