# Quotes

A small personal app for saving and finding quotes. Runs only on this laptop, works offline.

## Daily use

**One click:** double-click **Quotes** on your desktop (or `start-quotes.cmd` in this folder).
A window opens, the app starts, and your browser opens at http://localhost:3000 once it's ready.
Keep that window open while you use the app; close it to stop the app.
If the app is already running, the shortcut just opens the browser.

**By hand:** open a terminal in this folder, run `npm run dev`, go to http://localhost:3000.

Your quotes live in `data/quotes.json` (created with 3 samples on first run).

## Other commands

| Command | What it does |
|---|---|
| `npm test` | Runs the Vitest tests for the search/filter and form logic |
| `npm run lint` | Checks the code with ESLint |
| `npx tsc --noEmit` | Type-checks without building |
| `npm run build` | Production build (also checks the Cache Components rules) |

## Where things are

```
data/quotes.json                 your quotes
src/app/page.tsx                 main page: random quote, search, filters, list
src/app/quotes/new/page.tsx      add form
src/app/quotes/[id]/edit/page.tsx  edit form + delete
src/app/actions.ts               Server Actions: create, update, set status, delete
src/app/not-found.tsx            shown for an unknown quote id
src/components/                  QuoteCard, QuoteForm, Filters, StatusSelect,
                                 CopyButton, RandomQuote, DeleteButton
src/lib/quotes-store.ts          reads/writes the JSON file (server only)
src/lib/filter.ts                search + filter logic (pure, tested)
src/lib/quote-form.ts            form parsing + validation (pure, tested)
src/lib/types.ts                 the Quote type and status labels
```

## Notes on this Next.js version (16.5)

- **Cache Components is on.** Anything that reads the JSON file or the URL's search params sits inside `<Suspense>`, and `quotes-store.ts` calls `connection()` so quotes are read at request time, never baked in at build time.
- `params` and `searchParams` are **Promises**: `await` them.
- Docs for this exact version are in `node_modules/next/dist/docs/`.
