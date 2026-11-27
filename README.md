# Topic template

Template for a new topic in the series. On GitHub: **Use this template → Create a new repository** (do not fork).

## After creating it

1. In `astro.config.mjs` and `package.json`: replace `TOPIC-NAME` and the title.
2. `npm install`, then commit `package-lock.json` (the deploy needs it).
3. On GitHub: **Settings → Pages → Source: GitHub Actions**.
4. Write lessons in `src/content/docs/lessons/`, starting from `LESSON-TEMPLATE.md`.

`npm run dev` to preview the site locally.

## Adding Italian

1. Put the translations in `src/content/docs/it/`, with the **same file names** as the English ones
   (`lessons/strategy.md` → `it/lessons/strategy.md`).
2. In `astro.config.mjs` set `it: true`.

English pages keep their URLs; Italian ones live under `/it/`. A page not yet translated
shows the English version with a notice, so you can translate gradually.
