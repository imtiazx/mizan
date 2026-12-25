# Mizan

**Learn to weigh an AI before you trust it.** Live at [imtiazx.com/lab/mizan](https://imtiazx.com/lab/mizan)

![A brass balance scale. One good demo on the left, six pieces of evidence on the right.](docs/scale.webp)

Mizan is Arabic for a balance scale. It is a hands-on lab for evaluating generative AI, built like a
shelf of books, one per industry. In the first one, **Automotive**, you follow a car with a fault that
nobody can find, and deliver the AI system that finds it: from the first complaint to a year in
production. Healthcare, Finance, Retail and Public are placeholders.

- Five kinds of AI inside one problem: language model, RAG, classifier, agent, team of agents
- 23 labs, 13 figures and 11 diagrams, most of them made to be dragged, pulled or run
- Every formula symbol by symbol, with an example
- Red teaming, release decisions, monitoring, and what NIST, ISO and the EU AI Act ask, in plain words
- A notebook, folding, progress that is saved in the browser. No account, no tracking, no server

A hobby project. The companies are fictional, the AI is simulated, the maths is real.

**Start here if you are new to the code.** You need no experience with 3D or statistics.

| Read | When |
|---|---|
| This page | To run it and find your way around |
| [how-it-works.md](docs/how-it-works.md) | To understand the parts, with diagrams |
| [use-case.md](docs/use-case.md) | To see why this problem was chosen, with sources |
| [maths.md](docs/maths.md) | To understand a formula |
| [change-it.md](docs/change-it.md) | To edit a page, add an exercise or write the next book |
| [data.md](docs/data.md) | To use the datasets, or to see how they were made |
| [publish.md](docs/publish.md) | To put it online, and to see how it fits into imtiazx.com |
| [decisions.md](docs/decisions.md) | To see why something is the way it is |
| [roadmap.md](docs/roadmap.md) | To see what comes next |

## Run it

```bash
npm install
npm run dev      # then open http://localhost:3000/lab/mizan
npm run preview  # the finished site, exactly as Cloudflare serves it
npm test         # checks maths, content and that every lab can be solved
```

You need Node 22.18 or newer.

## The Automotive book

16 chapters, 91 pages, 120 exercises. About four and a half hours, plus three quarters of an hour of extras.
The times are estimates made from word counts, not measurements.

| Part | Chapters | What the reader does |
|---|---|---|
| Understand | 1 | Only looks. No questions |
| Plan | 2 to 4 | Idea, business case, risks, data, golden set, architecture |
| Build | 5 to 10 | Listener (language model), Librarian (RAG, and what to do when it breaks), Sorter (classification), Mechanic (agent and harness), Investigators (multi-agent) |
| Prove | 11, 12 | The exam with uncertainty, then red teaming |
| Run | 13 to 16 | Production, launch, monitoring, incident, before and after |

## Where things are

```
content/                  Words and numbers. Edit here first.
  index.ts                  Name, lead, the placeholder industries
  metrics.ts                The metrics library
  corpus.ts                 20 documents for the search lab
  book/                     The Automotive book
    c01.ts to c16.ts          One file per chapter
    index.ts                  Order of chapters, title
    maps.ts                   All diagrams: boxes and arrows as text
    pictures.ts               Words and numbers inside the other figures
    bench.ts                  Summary claims, agent runs, the incident
    echo.ts                   The simulated AI system: groups, controls, attacks, monitors
    sources.ts                Links for real-world facts

lib/                      Thinking. No pictures, no web page.
  book.ts                   The format of a page, progress and time estimate
  math.ts                   Every formula
  labs.ts                   The numbers behind the labs
  simulate.ts               Tests, attacks and life after launch
  retrieve.ts               The search engine
  route.ts                  Finds the way for every arrow in a diagram
  verdict.ts                What goes on the scale, and the recommendation
  scenes/                   One file per 3D picture. kit.ts is shared by all

components/               What you see and touch.
  Pages.tsx                 The shelf and the metrics page
  book/Book.tsx             Contents, progress, music, View menu, turning pages
  book/Frame.tsx            The card around every figure, lab, formula and exercise. Folds, fills the screen
  book/Notebook.tsx         Notes on the right, and "Add to notes" for selected text
  book/MapFig.tsx           Diagrams with boxes that can be dragged
  book/chart.tsx            Shared pieces for charts: size, dragging, bars, numbers below
  book/toys.tsx             Small simulations next to the formulas
  book/Blocks.tsx           Draws every kind of block: question, decision, formula and so on
  book/figures.tsx          Figures without a goal
  book/labs/                Labs with a goal
  book/state.ts             Saves place and answers in the browser
  book/view.ts              Saves notes, open panels and folded boxes

public/data/              Datasets for download
tests/                    The checks
```

The look (colors, type, the bar on top) comes from
[imtiazx.com](https://github.com/imtiazx/imtiazx.com) and lives in `app/globals.css`.

## Honesty rules

1. Every company, record and result is fictional. The AI systems are simulated, and the pages say so.
2. Facts from the real world have a link to their source.
3. The maths is real and runs in the browser. So is the search engine.
4. Limits belong to a fictional company, never to a metric.
5. Scores in the decision tables are the author's judgment, and labeled that way.
6. Nothing a reader enters leaves their browser.

## Credits

Typeface: Mona Sans by GitHub, SIL Open Font License (`public/fonts/OFL.txt`). 3D: three.js.
Layout ideas: [hft.md](https://hft.md/learn/expectation/). Sources of real-world facts: `content/book/sources.ts`.
