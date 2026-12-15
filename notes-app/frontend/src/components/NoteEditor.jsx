import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

const TOOLS = [
  ['Bold', 'toggleBold', 'bold'],
  ['Italic', 'toggleItalic', 'italic'],
  ['Bullet list', 'toggleBulletList', 'bulletList'],
  ['Numbered list', 'toggleOrderedList', 'orderedList'],
  ['Quote', 'toggleBlockquote', 'blockquote'],
];

export default function NoteEditor({ value, onChange }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
  });

  if (!editor) return null;
  return (
    <div className="editor">
      <div className="toolbar" role="toolbar" aria-label="Formatting">
        {TOOLS.map(([label, cmd, name]) => (
          <button
            key={cmd}
            type="button"
            aria-pressed={editor.isActive(name)}
            onClick={() => editor.chain().focus()[cmd]().run()}
          >
            {label}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
