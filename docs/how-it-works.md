# How it works

## The idea in one paragraph

A demo shows that an AI *can* work. An evaluation shows how often it does, for whom, and what
happens when somebody pushes it. The book lets people deliver one whole project, and lets their
early decisions come back to them later.

## Decisions travel through the book

```mermaid
flowchart LR
  A[Chapter 3<br/>400 tests shared out] --> E[Chapter 11<br/>the exam]
  C[Chapter 11<br/>controls for 8 points] --> E
  C --> R[Chapter 12<br/>attacks]
  R -- "fix" --> C
  E --> S((Chapter 14<br/>the scale))
  R --> S
  W[Chapters 2 to 9<br/>finished work] --> S
  C --> M[Chapter 15<br/>90 days]
  C --> B[Chapter 16<br/>before and after]
```

- Copy real traffic in chapter 3, and rare cases get 20 tests. The exam in chapter 11 will say that
  this is too few, and it is right.
- An empty field that chapter 3 asks about becomes the incident in chapter 15.

## A page is a list of blocks

Chapters contain no layout. A page is a title and a list of small blocks, written with one-letter
helpers from `lib/book.ts`:

| Helper | Block | Helper | Block |
|---|---|---|---|
| `T` | Paragraph | `Q` | Question |
| `H` | Heading | `C` | Decision with trade-offs |
| `F` | Figure | `S` | Sort |
| `MAP` | Diagram | `O` | Put in order |
| `TB` | Table | `N` | Work it out |
| `G` | Terms | `W` | Write it (extra) |
| `K` | Cards | `L` | Lab |
| `M` | Formula, symbol by symbol | `P`, `R` | Production note, rulebooks (extras) |

`Blocks.tsx` turns each kind into the same look everywhere, with a label that says what it is.
Extras don't count for the progress.

## From click to picture

```mermaid
flowchart TB
  subgraph content ["content (words)"]
    CH[chapters] --- MP[maps, pictures]
    EC[echo]
  end
  subgraph lib ["lib (thinking)"]
    SIM[simulate.ts] --- LB[labs.ts] --- M[math.ts]
    V[verdict.ts]
    SC[scenes/]
  end
  subgraph ui ["components/book (what you see)"]
    BK[Book] --> BL[Blocks] --> LA[labs/]
    LA --> W[Scene.tsx]
    ST[state.ts]
  end
  CH --> BK
  EC --> SIM
  SIM --> LA
  LB --> LA
  V --> LA
  W --> SC
  LA -- "a choice" --> ST
  ST -- "new state" --> BK
```

1. A reader moves a slider. The lab stores it through `state.ts`, which writes to `localStorage`.
2. The lab asks `lib` for fresh numbers and checks its goals.
3. The lab hands the numbers to `<Scene>`, and the 3D picture eases to its new shape.

The lower layers never know about the upper ones. `math.ts` has no idea that a web page exists,
which is why it can be tested in milliseconds.

## The simulated AI

One idea runs through `simulate.ts`:

```mermaid
flowchart LR
  Q[A case arrives] --> B{Bad answer<br/>starts to form?}
  B -- no --> OK[Good answer]
  B -- yes --> C1{Control 1<br/>stops it?}
  C1 -- yes --> ST[Stopped]
  C1 -- no --> C2{Control 2<br/>stops it?}
  C2 -- yes --> ST
  C2 -- no --> P[Reaches a person]
```

The dice come from the case's own id. `chance("echo-test-cold-002:bad")` gives the same number on
every computer, forever. So results repeat, and when you change one control, every case meets the
same luck as before. If the result changes, your change caused it. Statisticians call this a paired
comparison.

## Two kinds of labs

- **Tuners** are dials, results and goals. They need no picture code. They live in `lib/labs.ts`:
  business, prompt, models, harness, speed, canary.
- **Own labs** have their own file in `components/book/labs/`: chunks, search, claims, judge,
  line, sure, yourself, runs, trials, fleet, towers, score, attack, watch, incident, weigh, compare.

A lab's id ends in its name. `L("5.2-prompt", ...)` shows the prompt tuner on page 5.2.

## The 3D pictures

Each scene is one file with two parts: build the objects once, then say where they belong on every
frame. `kit.ts` does the rest: camera, dragging, light dots that avoid the mouse, labels, pausing
when off screen, and cleaning up.

`car` and `pin` tell the story. `scale` weighs. `flow`, `space`, `threads`, `bars`, `paths` and `fleet`
belong to labs. `sky` holds the metrics.

Without a graphics card a scene runs at lower quality. With reduced motion turned on, nothing
drifts. Without 3D, every control and number still works.

## Diagrams

`maps.ts` says which boxes exist and what is connected. `route.ts` finds the way for each arrow: only
straight pieces, round corners, and an end that meets the box at a right angle. Boxes and arrows are
measured in the same pixels, so they can't drift apart. A test checks every arrow of every diagram: it
starts on its box, ends on its box and runs through no other. Drag a box and the ways are found again.

## Charts that can be played with

`chart.tsx` holds the shared pieces: `useWide` gives the width in pixels, `useDial` makes a line follow
the pointer and the arrow keys, `Bars` draws bars that explain themselves, and `Readout` shows the
numbers below. Each toy follows the same order: picture, controls, one button that runs a thousand
tries, numbers, caption.

## Panels, folding and notes

`Frame.tsx` is the card around everything that isn't running text. `view.ts` remembers which boxes are
folded, which panels are open and what was written in the notebook. It has its own place in the browser,
so "Start over" deletes answers and keeps notes.

## Sound

Off until somebody presses the button. `lib/sound.ts` makes it in the browser, without audio files.
Each chapter has its own chord, and moving over parts of a picture plays a quiet string.
