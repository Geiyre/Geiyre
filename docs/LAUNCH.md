# Deploy and launch

**Everything that reaches `main` goes live by itself in about a minute.** Cloudflare fetches it from GitHub and runs
`npx wrangler deploy`.

## See the full website before launch

Open `https://geiyre.com/preview/<key>`. The owner has the key. The browser remembers it for 60 days, and
`https://geiyre.com/preview/off` forgets it. The key is never written in this repository, only its fingerprint.

New key: `openssl rand -hex 16`, then put `printf %s <key> | sha256sum` in `PREVIEW_HASH` in `wrangler.jsonc`.

## Open the website for everyone

Only when the owner says so.

1. Change `"SITE_MODE": "soon"` to `"open"` in `wrangler.jsonc`, and push to `main`.
2. Check the page, the news and the contact form.
3. Tell the people who signed up.

## Undo

In Cloudflare: Workers & Pages, `geiyre`, Deployments, and choose the version before. Or undo the change in GitHub.
