// Turns the text files in content/news/ into web/assets/data/news.json, which the News page reads.
// File name: 2026-12-25-short-name.md, or .en.md / .no.md / .so.md for one language each.
// First line "# Title", then the text. Files that start with "_" are left out. Runs by itself at every deploy.
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const FROM = new URL('../content/news/', import.meta.url),
  DATA = new URL('../web/assets/data/', import.meta.url),
  PICTURES = new URL('../web/assets/images/news/', import.meta.url);

const slug = t =>
  t
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'o')
    .replace(/å/g, 'a')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'post';
const escape = t =>
  t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' })[c]);
const unescape = t =>
  t.replace(
    /&(amp|lt|gt|quot|#x27);/g,
    (_, n) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#x27': "'" })[n],
  );
const inline = t =>
  escape(t)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) =>
      /^[\w\-.%]+$/.test(src) && !src.includes('..')
        ? `<img src="/assets/images/news/${src}" alt="${alt}" loading="lazy">`
        : '',
    )
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

function body(text) {
  let out = '';
  for (const block of text.trim().split(/\n\s*\n/)) {
    const lines = block
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean);
    if (lines[0]?.startsWith('#')) out += `<h3>${inline(lines.shift().replace(/^[# ]+/, ''))}</h3>`;
    if (!lines.length) continue;
    out += lines.every(l => /^[-*] /.test(l))
      ? `<ul>${lines.map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`
      : `<p>${inline(lines.join(' '))}</p>`;
  }
  return out;
}

const posts = {};
mkdirSync(DATA, { recursive: true });
for (const file of readdirSync(FROM).sort()) {
  if (file.startsWith('_') || file.toLowerCase() === 'readme.md') continue;
  if (/\.(jpe?g|png|webp|gif|avif)$/i.test(file)) {
    mkdirSync(PICTURES, { recursive: true });
    cpSync(new URL(encodeURIComponent(file), FROM), new URL(encodeURIComponent(file), PICTURES));
    continue;
  }
  const name = file.match(/^(?:(\d{4}-\d{2}-\d{2})[-_ ]*)?(.+?)(?:\.(en|no|so))?\.md$/i);
  if (!name) continue;
  const text = readFileSync(new URL(encodeURIComponent(file), FROM), 'utf8')
    .replace(/^\uFEFF/, '')
    .replace(/\r/g, '')
    .trim();
  if (!text) continue;
  const [, date = '', title, lang = 'any'] = name,
    hasTitle = text.startsWith('#'),
    end = (text + '\n').indexOf('\n'),
    words = title.replace(/-/g, ' '),
    heading = hasTitle
      ? text
          .slice(0, end)
          .replace(/^[# ]+/, '')
          .trim()
      : words[0].toUpperCase() + words.slice(1),
    html = body(hasTitle ? text.slice(end) : text),
    plain = unescape(html.split('</p>')[0].replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim(),
    id = [date, slug(title)].filter(Boolean).join('-');
  (posts[id] ??= { id, date, text: {} }).text[lang.toLowerCase()] = {
    title: heading,
    intro: plain.length < 170 ? plain : plain.slice(0, 160).replace(/ \S*$/, '') + ' …',
    html,
  };
}
const list = Object.values(posts).sort((a, b) => b.date.localeCompare(a.date));
writeFileSync(new URL('news.json', DATA), JSON.stringify(list, null, 1) + '\n');
console.log(`${list.length} post(s) written to news.json`);
