// Puts the texts from content/texts/ into the pages, in English, Norwegian and Somali. Runs by itself at every deploy.
// A block is "[number]", then EN:, NO: and SO:. The number is data-t in the page. A text that is missing or cannot be
// read never stops a deploy: the page keeps the one it has.
import { readFileSync, writeFileSync } from 'node:fs';

const FILES = { 'coming-soon.txt': 'soon/index.html', 'website.txt': 'index.html' };
const at = path => new URL('../' + path, import.meta.url);

export function read(text) {
  const blocks = {};
  let block, last;
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith('#')) continue;
    if (!line) {
      last = null;
      continue;
    }
    const id = line.match(/^\[(\d+)\]$/)?.[1],
      part = line.match(/^(EN|NO|SO)\s*:\s*(.*)$/i);
    if (id) {
      block = blocks[id] ??= {};
      last = null;
    } else if (part && block) block[(last = part[1].toLowerCase())] = part[2];
    else if (block && last) block[last] = `${block[last]} ${line}`.trim(); // a long text over several lines
  }
  return blocks;
}

const escape = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Spaces around a text belong to the page, and stay
const swap = (now, text) => now.match(/^\s*/)[0] + escape(text) + now.match(/\s*$/)[0];
export const fill = (page, blocks) =>
  page.replace(/<(\w+)([^<>]*) data-t="([\w-]+)"([^<>]*)>([^<]*)/g, (all, tag, a, id, b, en) => {
    const t = blocks[id];
    if (!t) return all;
    for (const l of ['no', 'so'])
      if (t[l])
        a = a.replace(new RegExp(`( data-${l}=")([^"]*)`), (_, start, now) => start + swap(now, t[l]));
    if (t.en) en = swap(en, t.en);
    return `<${tag}${a} data-t="${id}"${b}>${en}`;
  });

const texts = name => read(readFileSync(at('content/texts/' + name), 'utf8'));
/** All texts of a page. The website also uses some from the "coming soon" page: there data-t is "soon-" and the number. */
export const blocksOf = name => ({
  ...(name === 'website.txt' &&
    Object.fromEntries(Object.entries(texts('coming-soon.txt')).map(([id, b]) => ['soon-' + id, b]))),
  ...texts(name),
});

for (const [from, to] of Object.entries(FILES)) {
  const page = readFileSync(at('web/' + to), 'utf8'),
    done = fill(page, blocksOf(from));
  if (done !== page) writeFileSync(at('web/' + to), done);
}
