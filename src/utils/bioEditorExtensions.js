import { Mark, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import { BIO_SIZES } from './richText';

// Text size as a mark: <span data-size="lg">...</span>
export const FontSize = Mark.create({
  name: 'fontSize',

  addAttributes() {
    return {
      size: {
        default: null,
        parseHTML: element => element.getAttribute('data-size'),
        renderHTML: attributes => (attributes.size ? { 'data-size': attributes.size } : {}),
      },
    };
  },

  parseHTML() {
    return [{
      tag: 'span[data-size]',
      getAttrs: element => (BIO_SIZES[element.getAttribute('data-size')] ? null : false),
    }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setFontSize: size => ({ commands }) => commands.setMark(this.name, { size }),
      unsetFontSize: () => ({ commands }) => commands.unsetMark(this.name),
    };
  },
});

// Only the formatting sanitizeBioHtml() keeps: paragraphs, line breaks, bold,
// italic, underline, highlight and text size.
export const bioEditorExtensions = [
  StarterKit.configure({
    blockquote: false,
    bulletList: false,
    code: false,
    codeBlock: false,
    heading: false,
    horizontalRule: false,
    listItem: false,
    listKeymap: false,
    orderedList: false,
    strike: false,
    link: false,
  }),
  Highlight,
  FontSize,
];
