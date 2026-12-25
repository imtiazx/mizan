"use client";

import { useState, type PointerEvent, type ReactNode } from "react";
import type { Block } from "@/lib/book";
import { sound } from "@/lib/sound";
import { maps } from "@/content/book/maps";
import { figureNames } from "@/content/book/pictures";
import { Frame } from "./Frame";
import { figures } from "./figures";
import { labs } from "./labs";
import { MapFig } from "./MapFig";
import { Pick, Rich } from "./bits";
import { useAnswer, useBook } from "./state";
import { Tuner } from "./Tuner";
import { tuners } from "@/lib/labs";

type Of<K extends Block["k"]> = Extract<Block, { k: K }>;

/** Everything the reader does sits in the same frame. The label always says what kind of thing it is. */
function Task({ kind, id, ask, children }: { kind: string; id: string; ask: string; children: ReactNode }) {
  const { s } = useBook();
  return <Frame id={id} kind={kind.startsWith("Extra") ? "extra" : "exercise"} label={kind.startsWith("Extra") ? kind : `${kind} ${id}`} title={ask} done={s.done.includes(id)} big={false}>{children}</Frame>;
}

function Quiz({ b }: { b: Of<"quiz"> }) {
  const [tried, save] = useAnswer<number[]>(b.id);
  const { finish } = useBook();
  const seen = tried ?? [];
  const right = b.options.findIndex((o) => o.right);
  const solved = seen.includes(right);
  // Turn the list by a fixed amount for each question, so that the place gives nothing away.
  const turn = [...b.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % b.options.length;
  const list = b.options.map((o, i) => ({ o, i })).map((_, k, all) => all[(k + turn) % all.length]);
  const pick = (i: number) => {
    if (seen.includes(i) || solved) return;
    save([...seen, i]);
    if (i === right) { finish(b.id, seen.length === 0); sound.tap(); } else sound.wrong();
  };
  return (
    <Task kind="Question" id={b.id} ask={b.ask}>
      <div className="mz-options">
        {list.map(({ o, i }) => {
          const open = solved || seen.includes(i);
          return (
            <button key={o.t} type="button" disabled={open} data-result={open ? (o.right ? "good" : seen.includes(i) ? "bad" : "other") : undefined} onClick={() => pick(i)}>
              <strong><Rich t={o.t} /></strong>{open && <span><Rich t={o.why} /></span>}
            </button>
          );
        })}
      </div>
      {seen.length > 0 && !solved && <p className="mz-soft" role="status">Not that one. Read why, then try again.</p>}
    </Task>
  );
}

function Num({ b }: { b: Of<"number"> }) {
  const [saved, save] = useAnswer<{ v: string; tries: number; gave?: boolean }>(b.id);
  const { finish } = useBook();
  const [v, setV] = useState(saved?.v ?? "");
  const tries = saved?.tries ?? 0;
  const n = Number(String(saved?.v ?? "").replace(/[, $%]/g, ""));
  const ok = Boolean(saved) && Math.abs(n - b.answer) <= b.tol;
  const over = ok || saved?.gave;
  const check = () => {
    const x = Number(v.replace(/[, $%]/g, ""));
    if (!v.trim() || Number.isNaN(x)) return;
    const good = Math.abs(x - b.answer) <= b.tol;
    save({ v, tries: tries + 1 });
    if (good) { finish(b.id, tries === 0); sound.right(); } else sound.wrong();
  };
  return (
    <Task kind="Work it out" id={b.id} ask={b.ask}>
      <form className="mz-num" onSubmit={(e) => { e.preventDefault(); check(); }}>
        <label><span className="sr">Your answer</span><input id={`n-${b.id}`} inputMode="decimal" autoComplete="off" value={v} disabled={over} onChange={(e) => setV(e.target.value)} placeholder="Your answer" /></label>
        <span>{b.unit}</span>
        <button type="submit" className="btn" disabled={over || !v.trim()}>Check</button>
      </form>
      {tries > 0 && !over && <p className="mz-note" data-tone="bad" role="status"><strong>{n > b.answer ? "Too high." : "Too low."}</strong> <Rich t={b.hint} /></p>}
      {tries > 1 && !over && <button type="button" className="mz-link" onClick={() => { save({ v, tries, gave: true }); finish(b.id, false); }}>Show me how</button>}
      {over && <p className="mz-note"><strong>{ok ? "Right." : `It is ${b.answer} ${b.unit}.`}</strong> <Rich t={b.work} /></p>}
    </Task>
  );
}

function Sort({ b }: { b: Of<"sort"> }) {
  const [saved, save] = useAnswer<Record<number, string>>(b.id);
  const { finish } = useBook();
  const a = saved ?? {};
  const pick = (i: number, bin: string) => {
    if (a[i]) return;
    const now = { ...a, [i]: bin };
    save(now);
    if (bin === b.items[i].bin) sound.tap(); else sound.wrong();
    if (Object.keys(now).length === b.items.length) finish(b.id, b.items.every((x, k) => now[k] === x.bin));
  };
  const n = Object.keys(a).length;
  const good = b.items.filter((x, i) => a[i] === x.bin).length;
  return (
    <Task kind="Sort" id={b.id} ask={b.ask}>
      <ol className="mz-sort">
        {b.items.map((x, i) => (
          <li key={x.t} data-ok={a[i] ? a[i] === x.bin : undefined}>
            <div><strong><Rich t={x.t} /></strong>{x.body && <pre>{x.body}</pre>}</div>
            <Pick quiet label={x.t} options={b.bins.map((t) => ({ id: t, name: t, tone: a[i] ? (t === x.bin ? "good" : t === a[i] ? "bad" : undefined) : undefined }))} value={a[i]} onPick={(t) => pick(i, t)} />
            {a[i] && <p className="mz-why"><Rich t={x.why} /></p>}
          </li>
        ))}
      </ol>
      <p className="mz-soft" role="status">{n < b.items.length ? `${n} of ${b.items.length} sorted. The first choice counts.` : `${good} of ${b.items.length} right at the first try.`}</p>
    </Task>
  );
}

function Order({ b }: { b: Of<"order"> }) {
  const { s, finish } = useBook();
  const [list, setList] = useState(() => b.items.map((_, i) => i).sort((x, y) => ((x * 7 + 3) % 11) - ((y * 7 + 3) % 11)));
  const [checked, setChecked] = useState(false);
  const done = s.done.includes(b.id);
  const now = done ? b.items.map((_, i) => i) : list;
  const move = (i: number, d: number) => {
    const next = [...list];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setList(next);
    setChecked(false);
    sound.string(i + d, 0.3);
  };
  const ok = now.every((x, i) => x === i);
  // Drag a line by hand. It takes the place of whatever line the pointer is over.
  const [held, setHeld] = useState<number | null>(null);
  const drag = (e: PointerEvent) => {
    if (held === null) return;
    const row = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-place]");
    const from = list.indexOf(held);
    const to = row ? Number(row.dataset.place) : from;
    if (to === from) return;
    const next = [...list];
    next.splice(from, 1);
    next.splice(to, 0, held);
    setList(next);
    setChecked(false);
    sound.string(to, 0.3);
  };
  return (
    <Task kind="Put in order" id={b.id} ask={b.ask}>
      <ol className="mz-order">
        {now.map((x, i) => (
          <li key={x} data-place={i} data-held={held === x} data-ok={done || checked ? x === i : undefined}
            onPointerDown={(e) => { if (done || (e.target as HTMLElement).closest("button")) return; e.currentTarget.setPointerCapture(e.pointerId); setHeld(x); }} onPointerMove={drag} onPointerUp={() => setHeld(null)} onPointerCancel={() => setHeld(null)}>
            <span>{b.items[x]}</span>
            {!done && <div><button type="button" aria-label={`Move up: ${b.items[x]}`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button><button type="button" aria-label={`Move down: ${b.items[x]}`} disabled={i === now.length - 1} onClick={() => move(i, 1)}>↓</button></div>}
          </li>
        ))}
      </ol>
      {done ? <p className="mz-note"><strong>That is the order.</strong> <Rich t={b.why} /></p> : (
        <div className="actions"><button type="button" className="btn" onClick={() => { setChecked(true); if (ok) { finish(b.id); sound.right(); } else sound.wrong(); }}>Check the order</button>{checked && !ok && <p className="mz-soft" role="status">{list.filter((x, i) => x === i).length} are in the right place.</p>}</div>
      )}
    </Task>
  );
}

function Write({ b }: { b: Of<"write"> }) {
  const [saved, save] = useAnswer<{ v: string; open?: boolean; ticks?: number[] }>(b.id);
  const { finish } = useBook();
  const v = saved?.v ?? "";
  const n = v.trim().split(/\s+/).filter(Boolean).length;
  const ticks = saved?.ticks ?? [];
  return (
    <Task kind="Extra, write it" id={b.id} ask={b.ask}>
      <p className="mz-soft"><Rich t={b.hint} /></p>
      <textarea id={`w-${b.id}`} rows={6} value={v} aria-label={b.ask} onChange={(e) => save({ ...saved, v: e.target.value })} placeholder="Write here. It stays in this browser." />
      {!saved?.open ? (
        <div className="actions"><button type="button" className="btn" disabled={n < 15} onClick={() => { save({ ...saved!, open: true }); finish(b.id); }}>Compare with mine</button><p className="mz-soft">{n < 15 ? `${n} words. Try at least 15.` : `${n} words.`}</p></div>
      ) : (
        <div className="mz-model">
          <div><h4>One good version</h4><p><Rich t={b.model} /></p></div>
          <fieldset><legend>Be your own strict reviewer. Does yours have:</legend>
            {b.checks.map((c, i) => <label key={c} className="mz-check"><input type="checkbox" checked={ticks.includes(i)} onChange={() => save({ ...saved!, ticks: ticks.includes(i) ? ticks.filter((x) => x !== i) : [...ticks, i] })} /><span>{c}</span></label>)}
          </fieldset>
        </div>
      )}
    </Task>
  );
}

function Choice({ b }: { b: Of<"choice"> }) {
  const [mine, save] = useAnswer<number>(b.id);
  const { finish } = useBook();
  const [see, setSee] = useState<number | null>(null);
  const at = see ?? mine;
  const words = { pick: "What I would choose", fair: "Defensible", no: "Not here" };
  return (
    <Task kind="Decide" id={b.id} ask={b.ask}>
      <div className="mz-paths" data-open={mine !== undefined} style={{ ["--n" as string]: b.paths.length }}>
        {b.paths.map((p, i) => (
          <button key={p.name} type="button" data-mine={mine === i} data-v={mine !== undefined ? p.verdict : undefined} aria-pressed={at === i}
            onClick={() => { setSee(i); if (mine === undefined) { save(i); finish(b.id, p.verdict === "pick"); sound.tap(); } }}>
            <strong>{p.name}</strong><span>{p.what}</span>
            {mine !== undefined && (
              <>
                <i className="mz-crit">{b.by.map((c, k) => <span key={c}><small>{c}</small><b>{Array.from({ length: 5 }, (_, q) => <u key={q} data-on={q < p.scores[k]} />)}</b><small className="sr">{p.scores[k]} of 5</small></span>)}</i>
                <em>{words[p.verdict]}{mine === i && ". Your choice"}</em>
              </>
            )}
          </button>
        ))}
      </div>
      {mine === undefined ? <p className="mz-soft">Choose one. Then you see what each option gives and what it costs.</p> : (
        <>
          <p className="mz-note" data-tone={b.paths[at!].verdict === "no" ? "bad" : undefined} aria-live="polite"><strong>{b.paths[at!].name}.</strong> <Rich t={b.paths[at!].why} /></p>
          <p className="mz-soft"><Rich t={b.note} /> More filled dots are better. The scores are my judgment.</p>
        </>
      )}
    </Task>
  );
}

function Rules({ b, id }: { b: Of<"rules">; id: string }) {
  const [open, setOpen] = useState<number[]>([]);
  const all = open.length === b.list.length;
  return (
    <Frame id={id} kind="extra" label="Extra, rulebooks" title="What the rulebooks say, in plain words" big={false}><div className="mz-rules">
      <p><button type="button" className="mz-link" onClick={() => setOpen(all ? [] : b.list.map((_, i) => i))}>{all ? "Fold all" : "Unfold all"}</button></p>
      <ul>
        {b.list.map((r, i) => {
          const on = open.includes(i);
          return (
            <li key={r.frame + r.part} data-open={on}>
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])}><strong>{r.part}</strong><small>{r.frame}</small><i aria-hidden="true">{on ? "−" : "+"}</i></button>
              {on && <dl><div><dt>What it asks for</dt><dd><Rich t={r.says} /></dd></div><div><dt>What we do about it here</dt><dd><Rich t={r.here} /></dd></div></dl>}
            </li>
          );
        })}
      </ul>
    </div></Frame>
  );
}

function Cards({ b }: { b: Of<"cards"> }) {
  const [at, setAt] = useState<number | null>(0);
  return (
    <ul className="mz-cards">
      {b.list.map((c, i) => (
        <li key={c.t} data-open={at === i}>
          <button type="button" aria-expanded={at === i} onClick={() => { setAt(at === i ? null : i); sound.string(i % 10, 0.4); }}><strong>{c.t}</strong>{c.tag && <small>{c.tag}</small>}<i aria-hidden="true">{at === i ? "−" : "+"}</i></button>
          {at === i ? <div><p><Rich t={c.body} /></p>{c.more && <dl>{c.more.map(([a, d]) => <div key={a}><dt>{a}</dt><dd><Rich t={d} /></dd></div>)}</dl>}</div> : <p>{c.body.split(/(?<=[.!?]) /)[0].replace(/\*\*| ?\[[a-z]+\]/g, "")}</p>}
        </li>
      ))}
    </ul>
  );
}

function Maths({ b, id }: { b: Of<"math">; id: string }) {
  return (
    <Frame id={id} kind="formula" label="Formula" title={b.t} big={false}>
      <div className="mz-maths">
        <p><strong>Why we need it.</strong> <Rich t={b.why} /></p>
        <div className="mz-formula" dangerouslySetInnerHTML={{ __html: b.f }} />
        <table><thead><tr><th>Symbol</th><th>What it is</th><th>In our case</th></tr></thead>
          <tbody>{b.parts.map(([s, w, v]) => <tr key={s}><td>{s}</td><td><Rich t={w} /></td><td><Rich t={v} /></td></tr>)}</tbody></table>
        <p className="mz-eg"><strong>With numbers.</strong> <Rich t={b.eg} /></p>
        <p><strong>How to read it.</strong> <Rich t={b.read} /></p>
      </div>
    </Frame>
  );
}

/** `id` is the place in the book, such as "4-2:3". `n` numbers the figures of a page. */
export function BlockView({ b, id, n }: { b: Block; id: string; n: string }) {
  switch (b.k) {
    case "text": return <p className="mz-p"><Rich t={b.t} /></p>;
    case "head": return <h3 className="mz-h">{b.t}</h3>;
    case "fig": { const X = figures[b.id]; const [title, tag] = figureNames[b.id]; return <Frame id={id} kind="figure" label={`Figure ${n}`} title={title} tag={tag} cap={b.cap}><X /></Frame>; }
    case "map": return <Frame id={id} kind="figure" label={`Figure ${n}`} title={maps[b.id].title} tag="Drag the boxes" cap={b.cap}><MapFig id={b.id} /></Frame>;
    case "table": return (
      <figure className="mz-table"><div><table><thead><tr>{b.head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{b.rows.map((r) => <tr key={r[0]}>{r.map((x, i) => <td key={i} data-l={b.head[i]}><Rich t={x} /></td>)}</tr>)}</tbody></table></div>{b.cap && <figcaption><Rich t={b.cap} /></figcaption>}</figure>
    );
    case "terms": return <dl className="mz-terms">{b.list.map(([a, d]) => <div key={a}><dt>{a}</dt><dd><Rich t={d} /></dd></div>)}</dl>;
    case "cards": return <Cards b={b} />;
    case "math": return <Maths b={b} id={id} />;
    case "prod": return <Frame id={id} kind="extra" label="Extra, in production" title={b.t} big={false}><p className="mz-p"><Rich t={b.body} /></p></Frame>;
    case "rules": return <Rules b={b} id={id} />;
    case "quiz": return <Quiz b={b} />;
    case "number": return <Num b={b} />;
    case "sort": return <Sort b={b} />;
    case "order": return <Order b={b} />;
    case "write": return <Write b={b} />;
    case "choice": return <Choice b={b} />;
    case "lab": return <Lab b={b} />;
  }
}
function Lab({ b }: { b: Of<"lab"> }) {
  const { s } = useBook();
  const done = s.done.includes(b.id);
  const [page, name] = b.id.split(/-(.*)/);
  const X = labs[name];
  return (
    <Frame id={b.id} kind="lab" label={`Lab ${page}`} title={b.t} done={done}>
      <p className="mz-aim" data-done={done}><strong>{done ? "You did it:" : "Your goal:"}</strong> {b.goal}</p>
      {tuners[name] ? <Tuner id={b.id} lab={name} /> : <X id={b.id} />}
    </Frame>
  );
}
