# Start here

You need [Node.js](https://nodejs.org) 22 or newer. No keys and no Cloudflare account.

```
git clone https://github.com/Geiyre/Geiyre.git
cd Geiyre
npm install
npm run dev:open
```

Open http://localhost:8787. No email is sent from your machine.

| Command            | Does                                            |
| ------------------ | ----------------------------------------------- |
| `npm run dev`      | Shows what visitors see: the "coming soon" page |
| `npm run dev:open` | Shows the full website                          |
| `npm test`         | All tests                                       |
| `npm run format`   | Tidies the code. GitHub refuses untidy code     |
| `npm run news`     | Builds the news list from `content/news/`       |

Do **not** run `npm run deploy`: it changes the live site. See [LAUNCH.md](LAUNCH.md).
