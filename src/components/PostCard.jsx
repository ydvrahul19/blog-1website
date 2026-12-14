import { Link } from 'react-router-dom'
import { formatDate } from '../lib/utils'
import { Avatar } from './ui'

export default function PostCard({ post }) {
  return (
    <Link to={`/post/${post.id}`} className="card">
      <div className="card-text">
        <div className="byline">
          <Avatar name={post.authorName} /> {post.authorName}
        </div>
        <h2>{post.title}</h2>
        <p>{post.excerpt}</p>
        <small>{formatDate(post.createdAt)} · {post.readMinutes} min read</small>
      </div>
      {post.cover && <img src={post.cover} alt="" loading="lazy" />}
    </Link>
  )
}
