import DOMPurify from 'dompurify';

// Text sizes the bio editor offers. Stored as <span data-size="..."> and
// styled in globals.css under .bio-content. "Normal" is the absence of a size.
export const BIO_SIZES = {
  sm: 'Small',
  lg: 'Large',
  xl: 'Extra large',
};

const ALLOWED_TAGS = ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'mark', 'span'];
const ALLOWED_ATTR = ['data-size'];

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
// event handlers, links, styles, unknown sizes) is removed. Browser only.
export function sanitizeBioHtml(html) {
  if (typeof window === 'undefined') return '';

  if (!hookAdded) {
    DOMPurify.addHook('uponSanitizeAttribute', (_node, data) => {
      if (data.attrName === 'data-size' && !BIO_SIZES[data.attrValue]) {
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
