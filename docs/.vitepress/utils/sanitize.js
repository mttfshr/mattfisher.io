import DOMPurify from 'dompurify';
import { marked } from 'marked';

const MARKDOWN_OPTIONS = {
  USE_PROFILES: { html: true },
  FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select'],
  FORBID_ATTR: ['style']
};

// DOMPurify needs a DOM; without one (SSR) strip to plain text rather than pass HTML through.
function stripTags(html) {
  return String(html).replace(/<[^>]*>/g, '');
}

export function sanitizeHtml(html, options = MARKDOWN_OPTIONS) {
  if (!DOMPurify.isSupported) return stripTags(html);
  return DOMPurify.sanitize(html, options);
}

export function renderMarkdown(content) {
  return sanitizeHtml(marked.parse(content || ''));
}

// FTS snippet() output: only <mark> highlights are allowed.
export function sanitizeSnippet(html) {
  return sanitizeHtml(html || '', { ALLOWED_TAGS: ['mark'], ALLOWED_ATTR: [] });
}
