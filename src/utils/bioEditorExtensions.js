import { Extension, Mark, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import { BIO_ALIGNMENTS, BIO_FONTS, BIO_SIZES } from './richText';

// A mark stored as <span data-{attribute}="key">, where key must be in options.
const optionMark = ({ name, attribute, options, setCommand, unsetCommand }) => Mark.create({
  name,

  addAttributes() {
    return {
      value: {
        default: null,
        parseHTML: element => element.getAttribute(attribute),
        renderHTML: attributes => (attributes.value ? { [attribute]: attributes.value } : {}),
      },
    };
  },

  parseHTML() {
    return [{
      tag: `span[${attribute}]`,
      getAttrs: element => (options[element.getAttribute(attribute)] ? null : false),
    }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0];
  },

  addCommands() {
    return {
      [setCommand]: value => ({ commands }) => commands.setMark(name, { value }),
      [unsetCommand]: () => ({ commands }) => commands.unsetMark(name),
    };
  },
});

// Text size: <span data-size="lg">...</span>
export const FontSize = optionMark({
  name: 'fontSize',
  attribute: 'data-size',
  options: BIO_SIZES,
  setCommand: 'setFontSize',
  unsetCommand: 'unsetFontSize',
});

// Font: <span data-font="lora">...</span>
export const FontFamily = optionMark({
  name: 'fontFamily',
  attribute: 'data-font',
  options: BIO_FONTS,
  setCommand: 'setFontFamily',
  unsetCommand: 'unsetFontFamily',
});

// Paragraph alignment: <p data-align="justify">. Left is the default and is
// not stored. Ctrl+J justifies, as in WordPad.
export const TextAlign = Extension.create({
  name: 'textAlign',

  addGlobalAttributes() {
    return [{
      types: ['paragraph'],
      attributes: {
        textAlign: {
          default: null,
          parseHTML: element => {
            const value = element.getAttribute('data-align');
            return BIO_ALIGNMENTS.includes(value) && value !== 'left' ? value : null;
          },
          renderHTML: attributes => (attributes.textAlign ? { 'data-align': attributes.textAlign } : {}),
        },
      },
    }];
  },

  addCommands() {
    return {
      setTextAlign: align => ({ commands }) => (
        !align || align === 'left'
          ? commands.resetAttributes('paragraph', 'textAlign')
          : commands.updateAttributes('paragraph', { textAlign: align })
      ),
    };
  },

  addKeyboardShortcuts() {
    return {
      'Mod-j': () => this.editor.commands.setTextAlign('justify'),
    };
  },
});

// Only the formatting sanitizeBioHtml() keeps: paragraphs (with alignment),
// line breaks, bold, italic, underline, highlight, text size and font.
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
  FontFamily,
  TextAlign,
];
