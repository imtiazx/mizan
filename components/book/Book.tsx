"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { book, chapters, parts } from "@/content/book";
import { chapterMinutes, minutes, pageKey, progress, tasksOf, type Chapter } from "@/lib/book";
import { sound } from "@/lib/sound";
import { BlockView } from "./Blocks";
import { Icon, Section } from "./Frame";
import { Clip, Notebook } from "./Notebook";
import { BookContext, fresh, useSaved } from "./state";
import { kindNames, useView, useViewState, ViewContext, type Kind } from "./view";

interface Spot { key: string; c: Chapter; i: number }
const spots: Spot[] = chapters.flatMap((c) => c.pages.map((_, i) => ({ key: pageKey(c, i), c, i })));
const pct = (x: number) => `${Math.floor(x * 100)}%`;
/** 95 becomes "1 h 35 min". */
const long = (m: number) => (m < 55 ? `${Math.max(1, Math.round(m))} min` : `${Math.floor((m + 3) / 60)} h${Math.round(((m + 3) % 60) / 10) * 10 >= 10 && Math.round(((m + 3) % 60) / 10) * 10 < 60 ? ` ${Math.round(((m + 3) % 60) / 10) * 10} min` : ""}`);

/** 4.2, or 4.2a and 4.2b if a page has several figures. */
const figureNumber = ({ c, i }: Spot, at: number) => {
  const all = c.pages[i].b.flatMap((b, k) => (b.k === "fig" || b.k === "map" ? [k] : []));
  return `${c.n}.${i + 1}${all.length > 1 ? "abc"[all.indexOf(at)] ?? "" : ""}`;
};

const kinds: [string, string][] = [
  ["Question", "Pick an answer. If it is wrong you read why, and try again."],
  ["Decide", "Pick a way. Then you see what every option gives and costs, and why I would choose one of them."],
  ["Sort and order", "Small cases. The first choice counts, and each one explains itself."],
  ["Work it out", "A little arithmetic. A phone calculator is enough."],
  ["Lab", "Something to play with, and a goal to reach."],
  ["Formula", "What it is for, what each symbol means, and an example with our numbers."],
  ["Extra", "Writing exercises, notes from production, and what the rulebooks say. Worth it, not required."],
];

function Music() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const yes = () => setOn(true), no = () => setOn(false);
    addEventListener("music", yes);
    addEventListener("hush", no);
    return () => { removeEventListener("music", yes); removeEventListener("hush", no); };
  }, []);
  return <button type="button" className="mz-music" aria-pressed={on} onClick={() => setOn(sound.toggle())}><i aria-hidden="true"><b /><b /><b /></i>{on ? "Music on" : "Music off"}</button>;
}

/** What to show. Everything that can be hidden can be hidden from here. */
function ViewMenu() {
  const { view, set } = useView();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current!.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", away);
    addEventListener("keydown", away);
    return () => { removeEventListener("pointerdown", away); removeEventListener("keydown", away); };
  }, [open]);
  const turn = (k: Kind) => set((v) => ({ shut: v.shut.includes(k) ? v.shut.filter((x) => x !== k) : [...v.shut, k], own: Object.fromEntries(Object.entries(v.own).filter(([id]) => !id.startsWith(`${k}:`))) }));
  const kinds = Object.keys(kindNames) as Kind[];
  const clean = (v: { own: Record<string, boolean> }) => Object.fromEntries(Object.entries(v.own).filter(([id]) => id.startsWith("section:")));
  return (
    <div className="mz-view" ref={box}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><Icon d="M3 6h7M14 6h3M3 14h3M10 14h7M12 4v4M8 12v4" /><span>View</span></button>
      {open && (
        <div className="mz-view-menu">
          <fieldset className="mz-wideonly"><legend>Panels</legend>
            <label><input type="checkbox" checked={view.contents} onChange={() => set({ contents: !view.contents })} />Contents</label>
            <label><input type="checkbox" checked={view.notes} onChange={() => set({ notes: !view.notes })} />Notebook</label>
          </fieldset>
          <fieldset><legend>Show open</legend>
            {kinds.map((k) => <label key={k}><input type="checkbox" checked={!view.shut.includes(k)} onChange={() => turn(k)} />{kindNames[k]}</label>)}
          </fieldset>
          <p>Unticked boxes fold to one line. You can still open each of them.</p>
          <div><button type="button" className="mz-ghost" onClick={() => set((v) => ({ shut: kinds, own: clean(v) }))}>Fold all</button><button type="button" className="mz-ghost" onClick={() => set((v) => ({ shut: [], own: clean(v) }))}>Open all</button></div>
        </div>
      )}
    </div>
  );
}

/** One part of the contents. Only the part you are in is open, unless you decide otherwise. */
function TocPart({ part, here, share, children }: { part: string; here: boolean; share: number; children: ReactNode }) {
  const { view, set } = useView();
  const key = `section:part-${part}`;
  const shut = view.own[key] ?? !here;
  return (
    <div>
      <h2><button type="button" aria-expanded={!shut} onClick={() => set((v) => ({ own: { ...v.own, [key]: !shut } }))}><span>{part}</span><small>{pct(share)}</small><Icon d={shut ? "M5 7.5l5 5 5-5" : "M5 12.5l5-5 5 5"} /></button></h2>
      {!shut && children}
    </div>
  );
}

export function Book() {
  const api = useSaved();
  const look = useViewState();
  const { view, set: setView, sheet, setSheet } = look;
  const { s, ready, set } = api;
  const [at, setAt] = useState<string | null>(null);
  const [sure, setSure] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      setAt(spots.some((x) => x.key === h) ? h : null);
      setSheet(null);
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, [setSheet]);
  // On a wide screen a panel sits beside the text. On a small one it lies on top of it.
  const small = () => innerWidth < 1180;
  const turn = useCallback((p: "contents" | "notes") => { if (small()) setSheet(sheet === p ? null : p); else setView((v) => ({ [p]: !v[p] })); }, [sheet, setSheet, setView]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || t.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "[") turn("contents");
      if (e.key === "]") turn("notes");
      if (e.key === "Escape") setSheet(null);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [turn, setSheet]);
  // A new page starts at its top, and every chapter has its own chord.
  useEffect(() => {
    if (first.current) { first.current = false; if (!at) return; }
    document.documentElement.style.scrollBehavior = "auto";
    scrollTo(0, at ? Math.max(0, top.current!.getBoundingClientRect().top + scrollY - 64) : 0);
    document.documentElement.style.scrollBehavior = "";
    if (at) { set({ at }); sound.step(Number(at.split("-")[0])); }
  }, [at, set]);

  const n = at ? spots.findIndex((x) => x.key === at) : -1;
  const spot = n >= 0 ? spots[n] : null;
  const all = useMemo(() => progress(chapters, s.read, s.done), [s.read, s.done]);
  const of = useCallback((c: Chapter) => progress([c], s.read, s.done).share, [s.read, s.done]);
  const markRead = () => { if (spot && !s.read.includes(spot.key)) set((x) => ({ read: [...x.read, spot.key] })); };
  const page = spot?.c.pages[spot.i];
  const openTasks = page ? tasksOf(page).filter((t) => !s.done.includes(t.id)).length : 0;
  const next = spots[n + 1];
  const resume = spots.find((x) => x.key === s.at);

  const contents = (
    <nav className="mz-toc" aria-label="Contents">
      <a href="#start" className="mz-toc-cover" aria-current={spot ? undefined : "page"}>Cover</a>
      {parts.map((p) => (
        <TocPart key={p.id} part={p.id} here={!spot || spot.c.part === p.id} share={progress(chapters.filter((c) => c.part === p.id), s.read, s.done).share}>
          <ol>
            {chapters.filter((c) => c.part === p.id).map((c) => {
              const here = spot?.c === c;
              const done = of(c);
              return (
                <li key={c.n} data-here={here}>
                  <a href={`#${c.n}-1`} aria-current={here ? "true" : undefined}><b>{c.n}</b><span>{c.name}</span><i role="img" aria-label={`${pct(done)} done`} style={{ ["--p" as string]: done }} data-full={done >= 1} /></a>
                  {here && <ol>{c.pages.map((q, i) => <li key={q.t}><a href={`#${pageKey(c, i)}`} aria-current={i === spot!.i ? "page" : undefined} data-read={s.read.includes(pageKey(c, i)) && tasksOf(q).every((t) => s.done.includes(t.id))}>{q.t}</a></li>)}</ol>}
                </li>
              );
            })}
          </ol>
        </TocPart>
      ))}
    </nav>
  );

  return (
    <BookContext.Provider value={api}>
    <ViewContext.Provider value={look}>
      <div className="mz mz-book" data-ready={ready} ref={top}>
        <div className="mz-bar">
          <button type="button" className="mz-icon" aria-label="Contents" title="Contents ( [ )" aria-pressed={view.contents} data-sheet={sheet === "contents"} onClick={() => turn("contents")}><Icon d="M3.5 4h13v12h-13zM8 4v12" /></button>
          <p>{spot ? <><strong>{spot.c.name}</strong><span>{spot.c.n}.{spot.i + 1}</span></> : <strong>{book.title}</strong>}</p>
          <p className="mz-done" title="Pages read and exercises done"><i aria-hidden="true"><b style={{ width: pct(all.share) }} /></i><span>{pct(all.share)}</span></p>
          <Music />
          <ViewMenu />
          <button type="button" className="mz-icon" aria-label="Notebook" title="Notebook ( ] )" aria-pressed={view.notes} data-sheet={sheet === "notes"} onClick={() => turn("notes")}><Icon d="M5 3.5h10v13H5zM8 7h4M8 10h4M3.5 6.5h2M3.5 10h2M3.5 13.5h2" /></button>
        </div>
        <div className="mz-shell" data-contents={view.contents} data-notes={view.notes} style={{ ["--notes" as string]: `${view.wide}px` }}>
          <aside className="mz-side" data-sheet={sheet === "contents"}>{contents}</aside>
          {!spot ? (
            <article className="mz-page mz-cover-page">
              <header>
                <p className="mz-where">{book.name}</p>
                <h1>{book.title}</h1>
                <p className="mz-lead">{book.line}</p>
              </header>
              <div className="actions">
                <a className="btn" href={resume ? `#${resume.key}` : "#1-1"}>{resume ? `Continue on page ${resume.c.n}.${resume.i + 1}` : "Start with the problem"}</a>
                {resume && <button type="button" className="mz-link" onClick={() => { if (sure) set(fresh()); setSure(!sure); }}>{sure ? "Yes, delete my progress and answers" : "Start over"}</button>}
              </div>
              <Section id="cover-road" title="One story, sixteen chapters">
                <p className="mz-p">You follow one car, and one project: from the first complaint to a system that has been running for a year. Take about {long(chapters.reduce((a, c) => a + chapterMinutes(c), 0))} in total, and about an hour more for the extras. That is my estimate. Your place is saved in this browser, so nobody has to do it in one evening.</p>
                <ol className="mz-road">
                  {parts.map((p) => {
                    const cs = chapters.filter((c) => c.part === p.id);
                    return <li key={p.id}><strong>{p.id}</strong><span>{p.line}</span><small>{cs.length === 1 ? `Chapter ${cs[0].n}` : `Chapters ${cs[0].n} to ${cs[cs.length - 1].n}`}, {long(cs.reduce((a, c) => a + chapterMinutes(c), 0))}</small></li>;
                  })}
                </ol>
              </Section>
              <Section id="cover-kinds" title="What you will meet on the pages">
                <p className="mz-p">Every box has a small label that says what it is. Nothing is graded and nobody sees your answers.</p>
                <dl className="mz-terms">{kinds.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
              </Section>
              <Section id="cover-tools" title="Make it yours">
                <dl className="mz-terms">
                  <div><dt>Notebook</dt><dd>Opens on the right. One sheet for every page. Select a sentence in the book to put it there.</dd></div>
                  <div><dt>Contents</dt><dd>Hide it when you know the way. Each part folds on its own.</dd></div>
                  <div><dt>Boxes</dt><dd>Fold a box with its arrow, or let it fill the screen. View folds all formulas, exercises or extras at once.</dd></div>
                  <div><dt>Pictures</dt><dd>Nearly all of them can be dragged, pulled or run. The small word next to the figure number says how.</dd></div>
                </dl>
              </Section>
              <p className="mz-soft">Veldt Motors, Ines, Jonas and Echo are invented, and the AI systems are simulated. Facts from the real world have a link to their source. A hobby project, not work for my employer or a client. Never repair a car with it.</p>
            </article>
          ) : (
            <article className="mz-page" key={spot.key}>
              <header>
                <p className="mz-where"><span>{spot.c.part}</span><span>Chapter {spot.c.n}</span><span>Page {spot.i + 1} of {spot.c.pages.length}</span><span>About {long(minutes(page!))}</span></p>
                <h1>{page!.t}</h1>
                {spot.i === 0 && <p className="mz-lead">{spot.c.line}</p>}
              </header>
              {page!.b.map((b, i) => <BlockView key={i} b={b} id={`${spot.key}:${i}`} n={figureNumber(spot, i)} />)}
              <footer className="mz-turn">
                <div className="mz-chapter-bar"><p><strong>Chapter {spot.c.n}</strong> {pct(of(spot.c))} done</p><i aria-hidden="true">{spot.c.pages.map((q, i) => <b key={q.t} data-here={i === spot.i} data-read={s.read.includes(pageKey(spot.c, i))} />)}</i></div>
                {openTasks > 0 && <p className="mz-soft">{openTasks === 1 ? "One exercise is" : `${openTasks} exercises are`} still open on this page. You can go on and come back later.</p>}
                <div className="mz-turns">
                  {n > 0 && <a className="mz-back" href={`#${spots[n - 1].key}`}>Back</a>}
                  {next ? (
                    <a className="mz-next" href={`#${next.key}`} onClick={markRead}><small>{next.c === spot.c ? "Next page" : `Next, chapter ${next.c.n}`}</small><strong>{next.c === spot.c ? next.c.pages[next.i].t : next.c.name}</strong>{next.c !== spot.c && <span>{next.c.line}</span>}</a>
                  ) : (
                    <a className="mz-next" href="#start" onClick={markRead}><small>The end</small><strong>Close the book</strong><span>{pct(all.share)} done. The rest will wait for you.</span></a>
                  )}
                </div>
              </footer>
            </article>
          )}
          {(view.notes || sheet === "notes") && <Notebook page={spot?.key ?? "book"} />}
        </div>
        <Clip page={spot?.key ?? "book"} />
      </div>
    </ViewContext.Provider>
    </BookContext.Provider>
  );
}
