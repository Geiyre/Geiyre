# How it fits together

```
Visitor -> Cloudflare -> api/src/index.js -> middleware/gate.js -> web/soon/     before launch
                                                                -> web/          after launch
                                          -> routes/contact.js  -> email to the owner
```

| To change                            | Open                                          |
| ------------------------------------ | --------------------------------------------- |
| Text on the full website             | `web/index.html`                              |
| Look of the full website             | `web/assets/css/site.css`                     |
| Pictures on the full website         | `web/assets/images/`                          |
| Animations: front page / other pages | `web/assets/js/fibres.js` / `motion.js`       |
| Text on the "coming soon" page       | `web/soon/index.html`                         |
| Look of the "coming soon" page       | `web/soon/soon.css`                           |
| Countdown and the 2027 animation     | `web/soon/countdown.js`                       |
| News                                 | `content/news/`, see [NYHETER.md](NYHETER.md) |
| Contact form, sending                | `api/src/routes/contact.js`                   |
| Who sees what before launch          | `api/src/middleware/gate.js`                  |
| Address, mode and other settings     | `wrangler.jsonc`                              |

**Languages:** each text stands in the HTML in English, with Norwegian in `data-no` and Somali in `data-so`.

**News:** `scripts/news.mjs` makes `web/assets/data/news.json` at every deploy. Do not change that file by hand.

**Not in use yet:** the assistant (`web/assets/js/assistant.js`) asks `/api/chat`, which is not made. Its ready questions work.
