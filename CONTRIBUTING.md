# How we work

**Everything that reaches `main` goes live by itself.** So make a branch first.

1. `git switch main && git pull && git switch -c short-name`
2. Change, and try it with `npm run dev` or `npm run dev:open`, also at phone width (390 px) and in all three languages.
3. `npm run format` and `npm test`
4. Push the branch and open a pull request. The check "Test" must be green, and the owner says yes.

## Rules that must stay

- The full website opens only when the owner says so.
- Only the name "Geiyre" is shown. No employers or clients are named, and projects are described in general words.
- Every text is in English, Norwegian and Somali. English is the default.
- No password, key or token in the code. This repository is public.
- Everything runs on free plans. Do not add a paid service or a dependency without asking.
- Do not touch the MX and TXT records of geiyre.com: they carry the owner's email.
