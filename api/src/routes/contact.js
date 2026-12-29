// POST /api/contact: the contact form and the sign-up on the "coming soon" page. Each one is an email to the owner.
const TO = ['mohamed.geiyre', 'geiyre.com'].join('@');
const FROM = { email: 'kontakt@send.geiyre.com', name: 'Geiyre.com' };
const SITES = ['https://geiyre.com', 'https://www.geiyre.com'];

const answer = (success, status) =>
  Response.json({ success }, { status, headers: { 'Cache-Control': 'no-store' } });
const line = (value, max) =>
  String(value ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, max);

export async function contact(request, env) {
  if (request.method !== 'POST') return answer(false, 405);
  if (!SITES.includes(request.headers.get('Origin'))) return answer(false, 403);
  if (Number(request.headers.get('Content-Length') || 0) > 20000) return answer(false, 413);
  let form;
  try {
    form = await request.formData();
  } catch {
    return answer(false, 400);
  }
  if (form.get('botcheck')) return answer(true, 200); // a robot: pretend that it worked
  const name = line(form.get('name'), 100),
    email = line(form.get('email'), 200),
    message = String(form.get('message') ?? '')
      .trim()
      .slice(0, 4000);
  if (!name || !message || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return answer(false, 400);
  try {
    await env.EMAIL.send({
      to: TO,
      from: FROM,
      replyTo: email,
      subject: 'Ny melding fra geiyre.com: ' + name,
      text: `Navn: ${name}\nE-post: ${email}\n\n${message}\n`,
    });
    return answer(true, 200);
  } catch (e) {
    console.error(e.code, e.message);
    return answer(false, 502);
  }
}
