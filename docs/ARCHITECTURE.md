# How it fits together

```
Visitor -> Cloudflare -> api/src/index.js -> middleware/gate.js -> web/soon/     before launch
                                                                -> web/          after launch
                                          -> routes/contact.js  -> email to the owner
```

| To change                                     | Open                                          |
| --------------------------------------------- | --------------------------------------------- |
| Text on the full website, all languages       | `content/texts/website.txt`                   |
| Look of the full website                      | `web/assets/css/site.css`                     |
| Pictures on the full website                  | `web/assets/images/`                          |
| Animations: front page / other pages          | `web/assets/js/fibres.js` / `motion.js`       |
| Text on the "coming soon" page, all languages | `content/texts/coming-soon.txt`               |
| Look of the "coming soon" page                | `web/soon/soon.css`                           |
| Countdown and the 2027 animation              | `web/soon/countdown.js`                       |
| News                                          | `content/news/`, see [NYHETER.md](NYHETER.md) |
| Contact form, sending                         | `api/src/routes/contact.js`                   |
| Who sees what before launch                   | `api/src/middleware/gate.js`                  |
| Address, mode and other settings              | `wrangler.jsonc`                              |

**Languages:** each text is a block in `content/texts/` with EN, NO and SO. `scripts/texts.mjs` puts it into the pages at every
deploy, where `data-t` has the number of the block. Do not change the texts in the HTML: they are replaced. Short messages after
a form is sent, and the answers of the assistant, stand in the scripts.

**Shared:** the website uses `secure.js`, `contact.js` and `langbox.js` from `web/soon/`, so there is one of each.

**News:** `scripts/news.mjs` makes `web/assets/data/news.json` at every deploy. Do not change that file by hand.

**Not in use yet:** the assistant (`web/assets/js/assistant.js`) asks `/api/chat`, which is not made. Its ready questions work.
