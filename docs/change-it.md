# Change it

Small steps. After each one, look at the page.

## Before you start

```bash
git switch -c mizan-my-change
npm run dev
```

Work on a branch (a parallel copy). If something breaks, your live site is untouched.

## Change some text

1. Find the sentence in `content/`. In VS Code: Ctrl+Shift+F.
2. Edit it and save. The page updates by itself.
3. Run `npm test`. Some sentences quote computed numbers, and the tests notice if they stop matching.

Inside the text, `**two stars**` make bold, and `[jd]` becomes a link to that source in `sources.ts`.

## Add a question

Open the chapter, find the page, add a line to its list:

```ts
Q("5.1b", "Your question?", [
  ["A wrong answer", "Why it is wrong."],
  ["The right answer", "Why it is right.", 1],
]),
```

The id starts with chapter and page. A second exercise on the same page gets a `b`, a third a `c`.

## Change a diagram

Open `content/book/maps.ts`. `title` is the heading of the card. `x` is the column, `y` the row, both
start at 0. The arrows find their own way. Then run `npm test`: it tells you if an arrow would cross a box.

## Name a figure

Titles of the other figures, and the hint next to the number, are in `figureNames` in `pictures.ts`.

## Add a lab with sliders

Add an entry to `tuners` in `lib/labs.ts`: dials, and a `run` function that returns results and
goals. Then use `L("4.3-myname", "Title", "Goal")`. Add a winning setting to the test, so that nobody
gets a lab that can't be solved.

## Add a metric

Open `content/metrics.ts`, copy a similar entry and change it. `fools` says how it misleads. If
you can't fill that in, you don't know the metric yet. `seen` is the page where it appears, such as
`"6-4"`.

## Write the next book

1. Write chapter 1 on paper first, without the word AI.
2. Copy the folder `content/book/` to `content/healthcare/` and replace the content.
3. `Book.tsx`, `state.ts`, `Blocks.tsx`, `MapFig.tsx` and the labs import from the Automotive folder
   today. Pass the book in as a property first. That is about a day of work with Claude, and it is
   better done when the second book exists than guessed now.
4. Add a page in `app/`, a line in `app/sitemap.ts`, and take the entry out of `next` in
   `content/index.ts`.

## Change a color

Top of `app/mizan.css` for the page, and `ink` in `lib/scenes/kit.ts` for the 3D
scenes. Keep them equal.

## Publish

```bash
npm run check && npm test && npm run build
git add .
git commit -m "feat(mizan): say what changed"
git push -u origin mizan-my-change
```

## When something breaks

| You see | Try |
|---|---|
| `ERR_UNKNOWN_FILE_EXTENSION` in tests | Node is older than 22.18. Run `node -v` |
| "is out of date, run npm run data" | A lab's numbers changed. Run `npm run data` |
| A black box where 3D should be | Open the browser console (F12) and read the first red line |
| You want to test from zero | Open the cover of the book and press "Start over" |
