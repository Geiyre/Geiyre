# Geiyre

Personal website of the engineer Geiyre, in English (default), Norwegian and Somali: https://geiyre.com

Visitors see a "coming soon" page until the owner opens the full website. Both are in this repository.

## Documentation

| Read                                    | When you want to                                   |
| --------------------------------------- | -------------------------------------------------- |
| [START.md](docs/START.md)               | run it on your machine                             |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | know how it fits together, and which file to open  |
| [LAUNCH.md](docs/LAUNCH.md)             | deploy, look at the full website early, or open it |
| [NYHETER.md](docs/NYHETER.md)           | write a news post (in Norwegian)                   |
| [CONTRIBUTING.md](CONTRIBUTING.md)      | change something: how we work, and what must stay  |

## Built with

Plain HTML, CSS and JavaScript, without a framework. A small Cloudflare Worker sends the contact form and guards the full
website until launch. Email goes through Cloudflare Email Service.

## Folders

| Folder      | Part         | What is in it                                     |
| ----------- | ------------ | ------------------------------------------------- |
| `web/`      | **Frontend** | The website: pages, look, pictures and animations |
| `web/soon/` | **Frontend** | The "coming soon" page                            |
| `api/`      | **Backend**  | The contact form, and who sees what before launch |
| `content/`  | Content      | News, as text files                               |
| `brand/`    | Content      | Logo                                              |
| `docs/`     | Help         | Documentation                                     |
| `tests/`    | Help         | Automatic tests                                   |
| `scripts/`  | Help         | Helpers                                           |
