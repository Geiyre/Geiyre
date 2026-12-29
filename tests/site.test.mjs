// Checks the gate, the contact form, and that every file a page asks for is there. No server needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { blocksOf, fill, read } from '../scripts/texts.mjs';
import worker from '../api/src/index.js';

const WEB = new URL('../web', import.meta.url).pathname;
const file = path => {
  const p = WEB + path;
  if (!existsSync(p)) return null;
  return statSync(p).isDirectory() ? file(path.replace(/\/?$/, '/index.html')) : p;
};
const KEY = 'testkey';
const env = (more = {}) => ({
  SITE_MODE: 'soon',
  PREVIEW_HASH: createHash('sha256').update(KEY).digest('hex'),
  sent: [],
  ASSETS: {
    fetch: async r => {
      const p = file(new URL(r.url).pathname);
      return p ? new Response(readFileSync(p)) : new Response('', { status: 404 });
    },
  },
  ...more,
});
const get = (path, e = env(), headers = {}) =>
  worker.fetch(new Request('https://geiyre.com' + path, { headers }), e);
const SOON = readFileSync(WEB + '/soon/index.html', 'utf8'),
  FULL = readFileSync(WEB + '/index.html', 'utf8');

test('before launch, visitors only get the coming soon page', async () => {
  assert.equal(await (await get('/')).text(), SOON);
  assert.equal(await (await get('/index.html')).text(), SOON);
  for (const path of [
    '/index',
    '/assets/js/news.js',
    '/assets/data/news.json',
    '/assets/images/plant.webp',
    '//index.html',
  ])
    assert.notEqual((await get(path)).status, 200, path);
});
test('the private link opens the full website, and a wrong one does not', async () => {
  const r = await get('/preview/' + KEY);
  assert.equal(r.status, 302);
  const cookie = r.headers.get('Set-Cookie').split(';')[0];
  assert.equal(await (await get('/', env(), { Cookie: cookie })).text(), FULL);
  assert.equal((await get('/preview/wrong')).status, 404);
  assert.equal(await (await get('/', env(), { Cookie: 'preview=wrong' })).text(), SOON);
  assert.equal(await (await get('/', env({ PREVIEW_HASH: '' }), { Cookie: 'preview=' })).text(), SOON);
});
test('after launch, everyone gets the full website', async () => {
  assert.equal(await (await get('/', env({ SITE_MODE: 'open' }))).text(), FULL);
});
test('every file the pages ask for is there', () => {
  for (const page of [
    SOON,
    FULL,
    ...['/soon/soon.css', '/assets/css/site.css'].map(p => readFileSync(WEB + p, 'utf8')),
  ])
    for (const [path] of page.matchAll(/(?<=["'(\s,]|geiyre\.com)\/(assets|soon)\/[\w./-]+/g))
      assert.ok(file(path), path);
});

const send = (fields, headers = { Origin: 'https://geiyre.com' }) => {
  const e = env();
  e.EMAIL = { send: async m => e.sent.push(m) };
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  return worker
    .fetch(new Request('https://geiyre.com/api/contact', { method: 'POST', body, headers }), e)
    .then(r => [r.status, e.sent]);
};
const good = { name: 'Test', email: 'test@example.com', message: 'Hello' };
test('the contact form sends one email, with the visitor as the one to answer', async () => {
  const [status, sent] = await send(good);
  assert.equal(status, 200);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].replyTo, good.email);
});
test('the contact form refuses other sites, empty fields and robots', async () => {
  assert.equal((await send(good, { Origin: 'https://example.com' }))[0], 403);
  assert.equal((await send({ ...good, email: 'no' }))[0], 400);
  assert.equal((await send({ ...good, message: '' }))[0], 400);
  assert.equal((await send({ ...good, botcheck: 'on' }))[1].length, 0);
  assert.equal((await get('/api/contact')).status, 405);
  assert.equal((await get('/api/other', env({ SITE_MODE: 'open' }))).status, 404);
});

test('every text in content/texts has its place in the page, in three languages', () => {
  for (const [name, page] of [
    ['coming-soon.txt', SOON],
    ['website.txt', FULL],
  ]) {
    const blocks = blocksOf(name),
      ids = new Set([...page.matchAll(/ data-t="([\w-]+)"/g)].map(m => m[1]));
    for (const id of ids) assert.ok(blocks[id], `${name}: the page asks for [${id}]`);
    for (const [id, b] of Object.entries(blocks)) {
      assert.ok(b.en && b.no && b.so, `${name} [${id}]`);
      if (!id.startsWith('soon-')) assert.ok(ids.has(id), `${name}: [${id}] is not used`);
    }
  }
});
test('a corrected text reaches the page, and a broken one does no harm', () => {
  const page = '<p data-no="Hei" data-so="Haye" data-t="1">Hi</p>';
  assert.equal(
    fill(page, read('[1]\nEN: A "new" <one>\nSO : Cusub $&\nlaba')),
    '<p data-no="Hei" data-so="Cusub $&amp; laba" data-t="1">A &quot;new&quot; &lt;one&gt;</p>',
  );
  assert.equal(fill(page, read('EN: no number\n[x]\n[1]\nSO:')), page);
});
