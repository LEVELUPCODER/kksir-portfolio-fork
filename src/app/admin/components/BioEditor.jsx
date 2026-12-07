'use client'
import React, { useEffect, useRef } from 'react';
import { useEditor, useEditorState, EditorContent } from '@tiptap/react';
import {
  Bold, Italic, Underline, Highlighter, RemoveFormatting, Undo2, Redo2,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
} from 'lucide-react';
import { BIO_FONTS, BIO_SIZES, bioToHtml } from '@/utils/richText';
import { bioEditorExtensions } from '@/utils/bioEditorExtensions';

const ToolbarButton = ({ onClick, active, disabled, label, children }) => (
  <button
    type="button"
    onMouseDown={e => e.preventDefault()}
    onClick={onClick}
    disabled={disabled}
    title={label}
    aria-label={label}
    aria-pressed={active}
    className={`btn btn-xs btn-square ${active ? 'btn-primary' : 'btn-ghost'}`}
  >
    {children}
  </button>
);

const BioEditor = ({ value, onChange }) => {
  // The HTML this editor last reported, so prop updates it caused are not
  // pushed back into it.
  const lastEmitted = useRef(value);

  const editor = useEditor({
    extensions: bioEditorExtensions,
    content: bioToHtml(value),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'bio-content min-h-40 max-h-96 overflow-y-auto px-3 py-2 text-sm focus:outline-none',
        'aria-label': 'Bio',
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.isEmpty ? '' : editor.getHTML();
      lastEmitted.current = html;
      onChange(html);
    },
  });

  // Load the saved bio once it arrives. Skipped while the admin is typing so a
  // save response can't overwrite newer edits or move the cursor.
  useEffect(() => {
    if (!editor || editor.isFocused || value === lastEmitted.current) return;
    lastEmitted.current = value;
    editor.commands.setContent(bioToHtml(value), { emitUpdate: false });
  }, [editor, value]);

  const state = useEditorState({
    editor,
    selector: ({ editor }) => editor && {
      bold: editor.isActive('bold'),
      italic: editor.isActive('italic'),
      underline: editor.isActive('underline'),
      highlight: editor.isActive('highlight'),
      size: editor.getAttributes('fontSize').value || '',
      font: editor.getAttributes('fontFamily').value || '',
      align: editor.getAttributes('paragraph').textAlign || 'left',
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    },
  });

  const run = command => () => command(editor.chain().focus()).run();

  const onSizeChange = e => {
    const size = e.target.value;
    const chain = editor.chain().focus();
    (size ? chain.setFontSize(size) : chain.unsetFontSize()).run();
  };

  const onFontChange = e => {
    const font = e.target.value;
    const chain = editor.chain().focus();
    (font ? chain.setFontFamily(font) : chain.unsetFontFamily()).run();
  };

  const alignButtons = [
    { align: 'left', label: 'Align left', Icon: AlignLeft },
    { align: 'center', label: 'Center', Icon: AlignCenter },
    { align: 'right', label: 'Align right', Icon: AlignRight },
    { align: 'justify', label: 'Justify (Ctrl+J)', Icon: AlignJustify },
  ];

  return (
    <div className="rounded-lg border border-base-content/20 bg-base-100 text-base-content/80">
      <div className="flex flex-wrap items-center gap-1 border-b border-base-content/20 p-1.5">
        <ToolbarButton label="Bold (Ctrl+B)" active={state?.bold} disabled={!editor} onClick={run(c => c.toggleBold())}>
          <Bold className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton label="Italic (Ctrl+I)" active={state?.italic} disabled={!editor} onClick={run(c => c.toggleItalic())}>
          <Italic className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton label="Underline (Ctrl+U)" active={state?.underline} disabled={!editor} onClick={run(c => c.toggleUnderline())}>
          <Underline className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton label="Highlight (Ctrl+Shift+H)" active={state?.highlight} disabled={!editor} onClick={run(c => c.toggleHighlight())}>
          <Highlighter className="w-4 h-4" />
        </ToolbarButton>

        <select
          className="select select-bordered select-xs ml-1"
          value={state?.size || ''}
          onChange={onSizeChange}
          disabled={!editor}
          aria-label="Text size"
          title="Text size"
        >
          <option value="sm">{BIO_SIZES.sm}</option>
          <option value="">Normal</option>
          <option value="lg">{BIO_SIZES.lg}</option>
          <option value="xl">{BIO_SIZES.xl}</option>
        </select>

        <select
          className="select select-bordered select-xs"
          value={state?.font || ''}
          onChange={onFontChange}
          disabled={!editor}
          aria-label="Font"
          title="Font"
        >
          <option value="">Default font</option>
          {Object.entries(BIO_FONTS).map(([key, label]) => (
            <option key={key} value={key} style={{ fontFamily: `"${label}"` }}>{label}</option>
          ))}
        </select>

        <div className="mx-1 h-5 w-px bg-base-content/20" />

        {alignButtons.map(({ align, label, Icon }) => (
          <ToolbarButton
            key={align}
            label={label}
            active={state?.align === align}
            disabled={!editor}
            onClick={run(c => c.setTextAlign(align))}
          >
            <Icon className="w-4 h-4" />
          </ToolbarButton>
        ))}

        <div className="mx-1 h-5 w-px bg-base-content/20" />

        <ToolbarButton label="Clear formatting" disabled={!editor} onClick={run(c => c.unsetAllMarks())}>
          <RemoveFormatting className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton label="Undo (Ctrl+Z)" disabled={!state?.canUndo} onClick={run(c => c.undo())}>
          <Undo2 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton label="Redo (Ctrl+Y)" disabled={!state?.canRedo} onClick={run(c => c.redo())}>
          <Redo2 className="w-4 h-4" />
        </ToolbarButton>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
};

export default BioEditor;
