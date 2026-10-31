// Tiny HTML templating: interpolations are escaped unless wrapped in raw().
class Raw {
  constructor(s) { this.s = s; }
  toString() { return this.s; }
}

export const raw = (s) => new Raw(String(s));

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const render = (v) =>
  v == null || v === false ? '' : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(render).join('') : esc(v);

export const html = (strings, ...vals) =>
  raw(strings.reduce((out, s, i) => out + s + (i < vals.length ? render(vals[i]) : ''), ''));

// Inline markup for data strings: *italic*, **bold**, `code`, [text](href), and
// R0 -> R<sub>0</sub>. Input is escaped first, so data can't inject tags.
export const md = (s) =>
  raw(
    esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .replace(/\[(.+?)\]\((.+?)\)/g, (_, t, h) => `<a href="${h}"${/^https?:/.test(h) ? ' rel="noopener" target="_blank"' : ''}>${t}</a>`)
      .replace(/\bR0\b/g, 'R<sub>0</sub>'),
  );

// Plain-text version of md() for attributes and meta tags.
export const plain = (s) =>
  String(s ?? '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1').replace(/`(.+?)`/g, '$1')
    .replace(/\[(.+?)\]\((.+?)\)/g, '$1').replace(/\bR0\b/g, 'R₀');
