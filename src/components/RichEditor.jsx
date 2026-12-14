import { useEditor, EditorContent, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import {
  Bold, Italic, Underline, Strikethrough, Heading2, Heading3, List, ListOrdered,
  Quote, Code, SquareCode, Link2, ImagePlus, Minus, Undo2, Redo2,
} from 'lucide-react'
import { isWebUrl } from '../lib/utils'

// Used for writing and for reading, so a published post looks exactly like the draft.
// Content is stored as JSON, never raw HTML, which keeps script injection out.
export function useRichEditor({ content, editable = true }) {
  return useEditor({
    editable,
    content,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: !editable } }),
      Image,
      Placeholder.configure({ placeholder: 'Tell your story…' }),
    ],
    editorProps: { attributes: { class: 'prose', 'aria-label': 'Post content' } },
  }, [editable])
}

function addLink(editor) {
  const url = window.prompt('Link URL (leave empty to remove)', editor.getAttributes('link').href || 'https://')
  if (url === null) return
  if (!url || url === 'https://') return editor.chain().focus().extendMarkRange('link').unsetLink().run()
  if (!isWebUrl(url)) return window.alert('Use a link starting with http:// or https://')
  if (editor.state.selection.empty && !editor.isActive('link')) {
    return editor.chain().focus().insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] }).run()
  }
  editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
}

function addImage(editor) {
  const url = window.prompt('Image URL')
  if (!url) return
  if (!isWebUrl(url)) return window.alert('Use an image address starting with http:// or https://')
  editor.chain().focus().setImage({ src: url }).run()
}

const tools = [
  [Heading2, 'Heading', (c) => c.toggleHeading({ level: 2 }), ['heading', { level: 2 }]],
  [Heading3, 'Subheading', (c) => c.toggleHeading({ level: 3 }), ['heading', { level: 3 }]],
  [Bold, 'Bold', (c) => c.toggleBold(), ['bold']],
  [Italic, 'Italic', (c) => c.toggleItalic(), ['italic']],
  [Underline, 'Underline', (c) => c.toggleUnderline(), ['underline']],
  [Strikethrough, 'Strikethrough', (c) => c.toggleStrike(), ['strike']],
  [List, 'Bullet list', (c) => c.toggleBulletList(), ['bulletList']],
  [ListOrdered, 'Numbered list', (c) => c.toggleOrderedList(), ['orderedList']],
  [Quote, 'Quote', (c) => c.toggleBlockquote(), ['blockquote']],
  [Code, 'Inline code', (c) => c.toggleCode(), ['code']],
  [SquareCode, 'Code block', (c) => c.toggleCodeBlock(), ['codeBlock']],
  [Minus, 'Divider', (c) => c.setHorizontalRule()],
]

export default function RichEditor({ editor }) {
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e && [...tools.map(([, , , a]) => (a ? e.isActive(...a) : false)), e.isActive('link')],
  })
  if (!editor) return null

  const button = (Icon, label, onClick, on) => (
    <button key={label} type="button" title={label} aria-label={label} aria-pressed={!!on}
      className={on ? 'on' : ''} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>
      <Icon size={17} />
    </button>
  )

  return (
    <div className="editor">
      <div className="toolbar">
        {tools.map(([Icon, label, run], i) =>
          button(Icon, label, () => run(editor.chain().focus()).run(), active?.[i]))}
        {button(Link2, 'Link', () => addLink(editor), active?.[tools.length])}
        {button(ImagePlus, 'Image', () => addImage(editor))}
        {button(Undo2, 'Undo', () => editor.chain().focus().undo().run())}
        {button(Redo2, 'Redo', () => editor.chain().focus().redo().run())}
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
