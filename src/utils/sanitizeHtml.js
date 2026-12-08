import createDOMPurify from 'dompurify';

// For HTML fetched from outside this site (the NIT Jamshedpur website's API):
// publication abstracts and the responsibilities list. Keeps text formatting,
// lists, tables and http(s)/mailto links; removes scripts, event handlers,
// iframes, images, forms, styles, classes and ids.

const ALLOWED_TAGS = [
  'p', 'br', 'div', 'span',
  'strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup', 'small', 'mark',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'a',
];

let purify = null;

// Own DOMPurify instance, so its link hook and the bio sanitizer's hooks
// (src/utils/richText.js) don't affect each other.
function getPurify() {
  if (!purify) {
    purify = createDOMPurify(window);
    // External links open in a new tab without access to this page.
    purify.addHook('afterSanitizeAttributes', node => {
      if (node.tagName === 'A' && node.hasAttribute('href')) {
        node.setAttribute('target', '_blank');
        node.setAttribute('rel', 'noopener noreferrer');
      }
    });
  }
  return purify;
}

// Browser only: returns '' during server rendering.
export function sanitizeExternalHtml(html) {
  if (typeof window === 'undefined' || !html) return '';

  return getPurify().sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: ['href'],
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:)/i,
    ALLOW_DATA_ATTR: false,
  });
}
