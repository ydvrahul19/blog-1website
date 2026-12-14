import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EditorContent } from '@tiptap/react'
import { useAuth } from '../auth'
import { api } from '../lib/api'
import { formatDate } from '../lib/utils'
import { useRichEditor } from '../components/RichEditor'
import { Avatar, EmptyState, Spinner } from '../components/ui'

function Article({ post }) {
  const user = useAuth()
  const editor = useRichEditor({ content: post.content, editable: false })
  return (
    <article>
      {post.status === 'draft' && <span className="badge">Draft</span>}
      <h1 className="post-title">{post.title}</h1>
      <div className="post-meta">
        <Avatar name={post.authorName} />
        <div>
          <strong>{post.authorName}</strong>
          <small>{formatDate(post.createdAt)} · {post.readMinutes} min read</small>
        </div>
        {post.authorId === user.uid && <Link className="btn" to={`/edit/${post.id}`}>Edit</Link>}
      </div>
      {post.cover && <img className="cover" src={post.cover} alt="" />}
      <EditorContent editor={editor} />
    </article>
  )
}

export default function Post() {
  const { id } = useParams()
  const [post, setPost] = useState(undefined)

  useEffect(() => {
    setPost(undefined)
    api.getPost(id).then(setPost).catch(() => setPost(null))
  }, [id])

  return (
    <main className="container narrow">
      {post === undefined ? <Spinner />
        : post ? <Article key={post.id} post={post} />
        : <EmptyState title="Post not found"><Link to="/" className="btn">Back to home</Link></EmptyState>}
    </main>
  )
}
