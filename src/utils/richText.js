import DOMPurify from 'dompurify';

// Formatting options the bio editor offers. Each is stored as a data attribute
// (<span data-size="lg">, <span data-font="lora">, <p data-align="justify">)
// and styled in globals.css under .bio-content, so no inline styles are kept.

// Text sizes. "Normal" is the absence of a size.
export const BIO_SIZES = {
  sm: 'Small',
  lg: 'Large',
  xl: 'Extra large',
};

// Fonts (loaded in globals.css). "Default" is the absence of a font, so the
// text uses the site font chosen in Customization Settings.
export const BIO_FONTS = {
  merriweather: 'Merriweather',
  lora: 'Lora',
  playfair: 'Playfair Display',
  crimson: 'Crimson Text',
  georgia: 'Georgia',
  opensans: 'Open Sans',
  roboto: 'Roboto',
  montserrat: 'Montserrat',
  poppins: 'Poppins',
  dancing: 'Dancing Script',
};

// Paragraph alignment. "left" is the default and is not stored.
export const BIO_ALIGNMENTS = ['left', 'center', 'right', 'justify'];

const ALLOWED_VALUES = {
  'data-size': value => Boolean(BIO_SIZES[value]),
  'data-font': value => Boolean(BIO_FONTS[value]),
  'data-align': value => BIO_ALIGNMENTS.includes(value) && value !== 'left',
};

const ALLOWED_TAGS = ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'mark', 'span'];
const ALLOWED_ATTR = Object.keys(ALLOWED_VALUES);

// Bios saved before the rich text editor existed are plain text. The editor
// always saves a list of <p> blocks, so that is what marks rich text.
export function isRichText(value) {
  return /^\s*<p[\s>]/i.test(value || '');
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Plain text -> HTML: blank lines separate paragraphs, single newlines become <br>.
export function plainTextToHtml(text) {
  return (text || '')
    .split(/\r?\n\s*\r?\n/)
    .map(para => para.trim())
    .filter(Boolean)
    .map(para => `<p>${escapeHtml(para).replace(/\r?\n/g, '<br>')}</p>`)
    .join('');
}

// Bio as HTML, whether it was saved as plain text or rich text (not yet sanitized).
export function bioToHtml(bio) {
  return isRichText(bio) ? bio : plainTextToHtml(bio);
}

let hookAdded = false;

// Keeps only the formatting the editor can produce. Everything else (scripts,
// event handlers, links, styles, unknown sizes/fonts/alignments) is removed.
// Browser only.
export function sanitizeBioHtml(html) {
  if (typeof window === 'undefined') return '';

  if (!hookAdded) {
    DOMPurify.addHook('uponSanitizeAttribute', (_node, data) => {
      const isAllowed = ALLOWED_VALUES[data.attrName];
      if (isAllowed && !isAllowed(data.attrValue)) {
        data.keepAttr = false;
      }
    });
    hookAdded = true;
  }

  return DOMPurify.sanitize(html || '', {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
  });
}
