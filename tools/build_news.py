"""Turns the text files in posts/ into news.json, which the News page reads.

File name: 2026-12-25-short-name.md, or .en.md / .no.md / .so.md for one language each.
First line "# Title", then the text. Files that start with "_" are left out.
"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAME = re.compile(r'^(?:(\d{4}-\d{2}-\d{2})[-_ ]*)?(.+?)(?:\.(en|no|so))?\.md$', re.I)


def slug(text):
    for a, b in (('æ', 'ae'), ('ø', 'o'), ('å', 'a')):
        text = text.lower().replace(a, b)
    return re.sub(r'[^a-z0-9]+', '-', text).strip('-') or 'post'


def inline(text):
    text = html.escape(text, quote=True)
    def image(m):
        src = m[2]
        if not re.fullmatch(r'[\w\-./%]+', src) or '..' in src or src.startswith('/'):
            return ''
        return f'<img src="posts/{src}" alt="{m[1]}" loading="lazy">'
    text = re.sub(r'!\[([^\]]*)\]\(([^)\s]+)\)', image, text)
    text = re.sub(r'\[([^\]]+)\]\((https?://[^)\s]+)\)', r'<a href="\2" rel="noopener">\1</a>', text)
    return re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', text)


def body(text):
    out = []
    for block in re.split(r'\n\s*\n', text.strip()):
        lines = [l.strip() for l in block.splitlines() if l.strip()]
        if not lines:
            continue
        if lines[0].startswith('#'):
            out.append(f'<h3>{inline(lines.pop(0).lstrip("# "))}</h3>')
        if lines and all(re.match(r'[-*] ', l) for l in lines):
            out.append('<ul>' + ''.join(f'<li>{inline(l[2:])}</li>' for l in lines) + '</ul>')
        elif lines:
            out.append(f'<p>{inline(" ".join(lines))}</p>')
    return ''.join(out)


posts = {}
for f in sorted((ROOT / 'posts').glob('*.md')):
    if f.name.startswith('_') or f.name.lower() == 'readme.md':
        continue
    date, name, lang = NAME.match(f.name).groups()
    text = f.read_text(encoding='utf-8-sig').strip()
    if not text:
        continue
    first, _, rest = text.partition('\n')
    if not first.startswith('#'):
        first, rest = name.replace('-', ' ').capitalize(), text
    key = '-'.join(filter(None, (date, slug(name))))
    plain = re.sub(r'<[^>]+>', ' ', body(rest).split('</p>')[0])
    plain = html.unescape(re.sub(r'\s+', ' ', plain)).strip()
    posts.setdefault(key, {'id': key, 'date': date or '', 'text': {}})['text'][(lang or 'any').lower()] = {
        'title': first.lstrip('# ').strip(),
        'intro': plain if len(plain) < 170 else plain[:160].rsplit(' ', 1)[0] + ' …',
        'html': body(rest)}

result = sorted(posts.values(), key=lambda p: p['date'], reverse=True)
(ROOT / 'news.json').write_text(json.dumps(result, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print(f'{len(result)} post(s) written to news.json', file=sys.stderr)
