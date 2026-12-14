import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth'
import { api } from '../lib/api'
import { errorText, isWebUrl, plainText } from '../lib/utils'
import RichEditor, { useRichEditor } from '../components/RichEditor'
import { Alert, EmptyState, Spinner } from '../components/ui'

export default function Editor() {
  const { id } = useParams()
  const user = useAuth()
  const navigate = useNavigate()
  const editor = useRichEditor({ content: '' })
  const original = useRef(null)
  const dirty = useRef(false)
  const [title, setTitle] = useState('')
  const [cover, setCover] = useState('')
  const [state, setState] = useState(id ? 'loading' : 'ready')
  const [status, setStatus] = useState('draft')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id || !editor) return
    api.getPost(id).then((post) => {
      if (!post || post.authorId !== user.uid) return setState('missing')
      original.current = post
      setTitle(post.title); setCover(post.cover); setStatus(post.status)
      editor.commands.setContent(post.content, { emitUpdate: false })
      setState('ready')
    }).catch(() => setState('missing'))
  }, [id, editor, user.uid])

  // Warn before the tab is closed or reloaded with unsaved work.
  useEffect(() => {
    const mark = () => { dirty.current = true }
    const warn = (e) => { if (dirty.current) e.preventDefault() }
    editor?.on('update', mark)
    window.addEventListener('beforeunload', warn)
    return () => { editor?.off('update', mark); window.removeEventListener('beforeunload', warn) }
  }, [editor])

  async function save(nextStatus) {
    setError('')
    const text = plainText(editor.getJSON()).replace(/\s+/g, ' ').trim()
    if (!title.trim()) return setError('Give your post a title.')
    if (cover && !isWebUrl(cover)) return setError('The cover image must be an http(s) address.')
    if (nextStatus === 'published' && !text) return setError('Write something before publishing.')
    setSaving(true)
    const now = Date.now()
    try {
      const postId = await api.savePost(id, {
        title: title.trim(),
        cover: cover.trim(),
        content: editor.getJSON(),
        excerpt: text.length > 180 ? `${text.slice(0, 180)}…` : text,
        readMinutes: Math.max(1, Math.round(text.split(' ').length / 200)),
        status: nextStatus,
        authorId: user.uid,
        authorName: user.name.slice(0, 80),
        createdAt: original.current?.createdAt ?? now,
        updatedAt: now,
      })
      dirty.current = false
      navigate(nextStatus === 'published' ? `/post/${postId}` : '/my-posts')
    } catch (e) {
      setError(errorText(e)); setSaving(false)
    }
  }

  if (state === 'missing') return <main className="container narrow"><EmptyState title="Post not found" /></main>

  return (
    <main className="container narrow">
      {state === 'loading' && <Spinner />}
      <div hidden={state !== 'ready'}>
        <textarea rows={1} className="title-input" placeholder="Title" aria-label="Title" maxLength={150}
          value={title} onChange={(e) => { setTitle(e.target.value.replace(/\n/g, '')); dirty.current = true }} />
        <input className="cover-input" placeholder="Cover image URL (optional)" aria-label="Cover image URL"
          value={cover} onChange={(e) => { setCover(e.target.value); dirty.current = true }} />
        {isWebUrl(cover) && <img className="cover" src={cover} alt="Cover preview" />}
        <RichEditor editor={editor} />
        <Alert>{error}</Alert>
        <div className="actions">
          <button className="btn" disabled={saving} onClick={() => save('draft')}>
            {status === 'published' ? 'Unpublish to draft' : 'Save draft'}
          </button>
          <button className="btn primary" disabled={saving} onClick={() => save('published')}>
            {status === 'published' ? 'Update post' : 'Publish'}
          </button>
        </div>
      </div>
    </main>
  )
}
