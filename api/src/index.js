// Every request to geiyre.com starts here. docs/ARCHITECTURE.md explains the whole.
import { gate } from './middleware/gate.js';
import { contact } from './routes/contact.js';

const missing = () =>
  Response.json({ success: false }, { status: 404, headers: { 'Cache-Control': 'no-store' } });

async function api(request, env) {
  const { pathname } = new URL(request.url);
  if (pathname === '/api/contact') return contact(request, env);
  return missing();
}

export default {
  fetch: (request, env) => gate(request, env, () => api(request, env)),
};
