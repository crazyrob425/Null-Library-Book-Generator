/**
 * Sanitize untrusted HTML before it is inserted into the app or a downloaded guide.
 *
 * Marketing copy and book titles come from the model and from project files.
 * The review screen renders the long description with innerHTML, and the
 * publishing guide interpolates the same strings into a standalone HTML file.
 * Event-handler attributes and unexpected tags would run in the desktop
 * webview (which can call privileged IPC) or when the guide is opened.
 *
 * Formatting tags the marketing prompt asks for are kept. Every attribute is
 * dropped, so handlers, javascript: URLs, and style URLs cannot survive.
 */

const ALLOWED_TAGS = ['p', 'br', 'b', 'strong', 'i', 'em', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'blockquote'] as const;
const ALLOWED = new Set<string>(ALLOWED_TAGS);
const DANGEROUS_BLOCKS = 'script|style|iframe|object|embed|svg|math|link|meta|textarea|noscript|template|title';

const ALLOWED_TAG_RE = new RegExp(`^</?(?:${ALLOWED_TAGS.join('|')})>$`, 'i');

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeMarketingHtml(html: string): string {
  if (!html) return '';
  let sanitized = String(html).replace(/<!--[\s\S]*?-->/g, '');

  const block = new RegExp(
    `<\\s*(${DANGEROUS_BLOCKS})\\b[^>]*>[\\s\\S]*?<\\s*/\\s*\\1\\s*>`,
    'gi',
  );
  const opener = new RegExp(`<\\s*(${DANGEROUS_BLOCKS})\\b[^>]*>`, 'gi');
  let previous = '';
  while (sanitized !== previous) {
    previous = sanitized;
    sanitized = sanitized.replace(block, '').replace(opener, '');
  }

  sanitized = sanitized.replace(/<\/?\s*([a-zA-Z0-9]+)\b[^>]*>/g, (match, tag: string) => {
    const name = tag.toLowerCase();
    if (!ALLOWED.has(name)) return '';
    if (/^<\s*\//.test(match)) return `</${name}>`;
    return name === 'br' ? '<br>' : `<${name}>`;
  });

  // Drop unclosed or malformed markup the tag pass did not recognize.
  // An unclosed "<img ... onerror" at end of input must not reach innerHTML.
  sanitized = sanitized.replace(/<[^>]*>|<[^<]*/g, (token) => (ALLOWED_TAG_RE.test(token) ? token : ''));
  return sanitized;
}
