# Notes for people and AI assistants

Read `README.md` and `docs/how-it-works.md` before changing anything.

- Lives at imtiazx.com/lab/mizan. The portfolio is a different repository on the same domain. Links to it
  are plain `<a>` tags. Links inside Mizan use `next/link`, without `/lab/mizan` in front.
- Copy lives in `content/`, maths in `lib/math.ts`, 3D pictures in `lib/scenes/`.
- The book is in `content/book/`, one file per chapter, written with the helpers in `lib/book.ts`.
  Chapter 1 never asks a question.
- Diagrams are data in `maps.ts`. Arrows come from `lib/route.ts`. Never draw them by hand.
- Every number on screen is computed. If a sentence quotes a number, a test checks it.
- Every lab needs a test that it can be solved. Real-world facts need an entry in `sources.ts`.
- Simulated things say so next to them. Limits belong to a fictional company, never to a metric.
- After changing a lab: `npm run data`, then `npm test`, `npm run check`, `npm run build`.
- `lib` and `content` import each other with `.ts` endings, so Node can run the tests without a build.
- No server, no tracking, no secrets, no email addresses. No material from an employer or client.
- Simple words, short sentences. No em-dashes. "Twitter", not "X". One-word menu labels.
- No two file names that differ only in capital letters.

Commits: `type(scope): description`. Types: feat, fix, perf, refactor, docs, build, chore.
