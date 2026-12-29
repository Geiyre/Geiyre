// Stands in front of every request, pages and files included.
// SITE_MODE "soon": visitors only get the "coming soon" page. SITE_MODE "open": everyone gets the full website.
// The owner opens the full website early with a private link, /preview/<key>. Only the key's fingerprint,
// PREVIEW_HASH, is in wrangler.jsonc.

// What the "coming soon" page is made of, and the contact form
const OPEN = /^\/(soon\/|assets\/fonts\/|api\/contact$)/;
const DAYS = 60;

const go = (to, cookie) =>
  new Response(null, {
    status: 302,
    headers: { Location: to, 'Cache-Control': 'no-store', ...(cookie && { 'Set-Cookie': cookie }) },
  });

// The same address shows different pages to visitors and the owner, so browsers must not keep it.
const fresh = page => {
  const r = new Response(page.body, page);
  r.headers.set('Cache-Control', 'no-store');
  return r;
};

const sha = async text =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))]
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

const valid = async (key, env) => !!key && !!env.PREVIEW_HASH && (await sha(key)) === env.PREVIEW_HASH;

export async function gate(request, env, api) {
  const url = new URL(request.url),
    path = url.pathname,
    next = () => (path.startsWith('/api/') ? api() : env.ASSETS.fetch(request));
  if (env.SITE_MODE === 'open') return next();

  const cookie = (value, age) => `preview=${value}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${age}`;
  const key = path.match(/^\/preview\/(\w+)$/)?.[1];
  if (key === 'off') return go('/', cookie('', 0));
  if (await valid(key, env)) return go('/', cookie(key, DAYS * 86400));

  if (OPEN.test(path)) return next();
  const mine = (request.headers.get('Cookie') || '').match(/(?:^|; *)preview=(\w+)/)?.[1];
  if (await valid(mine, env)) return fresh(await next());

  if (path === '/' || path === '/index.html')
    return fresh(await env.ASSETS.fetch(new Request(new URL('/soon/', url), { headers: request.headers })));
  return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
}
