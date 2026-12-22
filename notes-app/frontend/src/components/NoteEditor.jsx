import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

const TOOLS = [
  { label: 'Bold', text: 'B', run: (c) => c.toggleBold(), active: 'bold' },
  { label: 'Italic', text: 'I', run: (c) => c.toggleItalic(), active: 'italic' },
  { label: 'Strikethrough', text: 'S', run: (c) => c.toggleStrike(), active: 'strike' },
  { label: 'Heading', text: 'H', run: (c) => c.toggleHeading({ level: 2 }), active: ['heading', { level: 2 }] },
  { label: 'Bullet list', text: '• List', run: (c) => c.toggleBulletList(), active: 'bulletList' },
  { label: 'Numbered list', text: '1. List', run: (c) => c.toggleOrderedList(), active: 'orderedList' },
  { label: 'Quote', text: '“ Quote', run: (c) => c.toggleBlockquote(), active: 'blockquote' },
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
        {TOOLS.map((tool) => {
          const pressed = Array.isArray(tool.active) ? editor.isActive(...tool.active) : editor.isActive(tool.active);
          return (
            <button
              key={tool.label}
              type="button"
              className={`tool tool--${tool.label.split(' ')[0].toLowerCase()}`}
              aria-label={tool.label}
              aria-pressed={pressed}
              onClick={() => tool.run(editor.chain().focus()).run()}
            >
              {tool.text}
            </button>
          );
        })}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
