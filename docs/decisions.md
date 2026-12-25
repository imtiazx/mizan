# Decisions

What was decided, and why. Add a new one at the bottom when you change direction.

**1. Mizan is a folder of imtiazx.com, not a separate site.** One domain, one look. See decision 21 for the code.

**2. Generative AI first.** Machine learning appears where it belongs inside a project (chapter 8).

**3. No server, no database, no live model.** Everything runs in the browser. It is free to host, fast,
safe from abuse, and gives everyone the same result. The cost: answers are simulated, and the pages say so.

**4. Repeatable chance.** Results come from seeded numbers, so they can be explained and tested.

**5. The recommendation is a rule anyone can read.** It sits in `lib/verdict.ts`.

**6. No universal thresholds.** Limits belong to the fictional company.

**7. No new dependency.** three.js was already there. Formulas use the browser's own MathML.

**8. Version 1 is retired.** It had five short cases in six stages. Playing it showed three problems:
readers were asked before they understood, they lost track of where they were, and it was over in 15
minutes. Kept: maths, simulator, most 3D scenes, the metrics library.

**9. One industry, one problem, one book.** Five kinds of AI inside one problem show how parts depend
on each other. Five small unrelated cases can't.

**10. Chapter 1 asks nothing.** Understanding comes first. A test guards this.

**11. A real life cycle instead of six stages.** From ideation to retirement, with the parts a proof of
concept never shows: harness, tracing, cost, fallback, canary, incident.

**12. Every option gets its reasons.** A decision shows what each path gives and costs, and why the
others were not chosen. The scores are the author's judgment and say so.

**13. Every block has a label.** Nothing may come out of nowhere. The confidence question from version 1
became one lab in chapter 8, where it is explained.

**14. Rulebooks are folded and optional.** What it asks, in plain words, and what we do about it here.
Two sentences each. They are extras and don't count for the progress.

**15. Progress is saved for good.** `localStorage` instead of the browser tab, since nobody reads four
hours at once. Still no account and no tracking.

**16. Music is off by default** and one press away on every page.

**17. A narrow column for text, one card for everything else.** Learned from [hft.md](https://hft.md/learn/expectation/),
a course on probability: calm pages, numbered figures that all look alike, and a simulation next to each
formula. The look, the content and the code are our own.

**18. Flat charts where you read values, 3D where you see a thing.** The test columns and the Sorter's piles
used to be 3D. Flat, they are easier to read and can be pulled by hand. The car, the pin and the scale stay 3D.

**19. Readers decide what they see.** Contents, notebook and every kind of box can be closed. Nothing
disappears: a folded box keeps its title.

**20. Notes stay in the browser,** and can be copied or downloaded as a text file.

**21. Its own repository, the same address.** Mizan and the portfolio are separate projects. The portfolio
is on Vercel and passes everything below `/lab/mizan` on to this one, on Cloudflare. Each can change, break and be undone without the other, and
no second domain is needed. The price: colors and the bar on top exist twice.

**22. Plain files, no server.** `next build` writes finished pages to `out/`. Nothing runs on Cloudflare, so there is
nothing to attack and nothing to pay per visitor.
