// The contact form and the sign-up on geiyre.com both post to /api/contact. Everything else is a plain file.
const TIL = ["mohamed.geiyre", "geiyre.com"].join("@");
const FRA = { email: "kontakt@send.geiyre.com", name: "Geiyre.com" };
const SIDER = ["https://geiyre.com", "https://www.geiyre.com"];

const svar = (data, status) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const nei = (status) => svar({ success: false }, status);
const linje = (v, maks) => String(v ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, maks);

async function kontakt(request, env) {
  let f;
  try { f = await request.formData(); } catch { return nei(400); }
  if (f.get("botcheck")) return svar({ success: true }, 200); // a robot: pretend that it worked
  const navn = linje(f.get("name"), 100), epost = linje(f.get("email"), 200);
  const melding = String(f.get("message") ?? "").trim().slice(0, 4000);
  if (!navn || !melding || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(epost)) return nei(400);
  try {
    await env.EMAIL.send({
      to: TIL, from: FRA, replyTo: epost,
      subject: "Ny melding fra geiyre.com: " + navn,
      text: `Navn: ${navn}\nE-post: ${epost}\n\n${melding}\n`,
    });
    return svar({ success: true }, 200);
  } catch (e) {
    console.error(e.code, e.message);
    return nei(502);
  }
}

export default {
  async fetch(request, env) {
    const sti = new URL(request.url).pathname;
    if (!sti.startsWith("/api/")) return env.ASSETS ? env.ASSETS.fetch(request) : new Response("Not found", { status: 404 });
    if (sti !== "/api/contact") return nei(404);
    if (request.method !== "POST") return nei(405);
    if (!SIDER.includes(request.headers.get("Origin"))) return nei(403);
    if (Number(request.headers.get("Content-Length") || 0) > 20000) return nei(413);
    return kontakt(request, env);
  },
};
