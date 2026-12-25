"use client";

import { useEffect, useMemo, useState } from "react";
import { corpus, questions } from "@/content/corpus";
import { answered, chunks, facts, manual, type Cut } from "@/lib/labs";
import { mean, ndcgAt, precisionAt, recallAt, reciprocalRank } from "@/lib/math";
import { buildIndex, place, search, type Method } from "@/lib/retrieve";
import { Scene } from "../../Scene";
import { Badge, Caption, Goals, percent, Pick, Slide, Switch } from "../bits";
import { useBook } from "../state";

/** Cut one manual page into pieces and see which questions can still be answered. */
export function Chunks({ id }: { id: string }) {
  const [size, setSize] = useState(120);
  const [overlap, setOverlap] = useState(0);
  const [cut, setCut] = useState<Cut>("size");
  const [on, setOn] = useState(0);
  const { finish } = useBook();
  const cs = useMemo(() => chunks(size, Math.min(overlap, size - 40), cut), [size, overlap, cut]);
  const ok = answered(cs);
  const torn = cs.filter((c) => c.to < manual.length && manual[c.to - 1] !== "\n").length;
  const each = Math.round(cs.reduce((a, c) => a + c.to - c.from, 0) / cs.length);
  const goals = [
    { name: "Questions with all facts in one piece", value: `${ok.filter(Boolean).length} of 5`, goal: "5 of 5", ok: ok.every(Boolean) },
    { name: "Torn sentences", value: String(torn), goal: "None", ok: torn === 0 },
    { name: "Average piece", value: `${each} characters`, goal: "230 or fewer", ok: each <= 230 },
  ];
  const won = goals.every((g) => g.ok);
  useEffect(() => { if (won) finish(id); }, [won, id, finish]);
  const c = cs[Math.min(on, cs.length - 1)];
  return (
    <div className="mz-two">
      <div className="mz-manual" aria-label="A manual page, cut into pieces">
        {(() => {
          // Every character belongs to one or more pieces. Split the page where any piece starts or ends.
          const marks = [...new Set([0, manual.length, ...cs.flatMap((x) => [x.from, x.to])])].sort((a, b) => a - b);
          return marks.slice(0, -1).map((m, i) => {
            const inside = cs.map((x, k) => (x.from <= m && x.to > m ? k : -1)).filter((k) => k >= 0);
            return <span key={m} data-odd={inside[0] % 2} data-both={inside.length > 1} data-on={m >= c.from && m < c.to} onPointerEnter={() => setOn(inside[0])} onClick={() => setOn(inside[0])}>{manual.slice(m, marks[i + 1])}</span>;
          });
        })()}
      </div>
      <div className="mz-stack">
        <Pick label="Where to cut" options={[{ id: "size" as Cut, name: "After a fixed length" }, { id: "lines" as Cut, name: "At the end of a line" }]} value={cut} onPick={setCut} />
        <Slide label="Largest piece" value={size} min={80} max={600} step={20} show={`${size} characters`} onChange={setSize} />
        <Slide label="Overlap" value={overlap} min={0} max={160} step={20} show={`${overlap} characters`} onChange={setOverlap} />
        <ul className="mz-ticks">{facts.map((f, i) => <li key={f.q} data-ok={ok[i]}>{f.q}</li>)}</ul>
        <Goals list={goals} />
        <p className="mz-soft">{cs.length} pieces. {won ? "Structure beats size: a table row without its header is only a number." : ok.every(Boolean) ? "All answers survive. Now without waste." : "Look at the limits table. Which piece knows what 0.10 V refers to?"}</p>
      </div>
    </div>
  );
}

const methods: { id: Method; name: string }[] = [{ id: "words", name: "Match words" }, { id: "shape", name: "Match likeness" }, { id: "both", name: "Combine both" }];

/** A real search engine over 20 documents. */
export function Search({ id }: { id: string }) {
  const ix = useMemo(() => buildIndex(corpus), []);
  const [text, setText] = useState(questions[0].text);
  const [method, setMethod] = useState<Method>("words");
  const [k, setK] = useState(3);
  const [clean, setClean] = useState(false);
  const [help, setHelp] = useState(false);
  const { finish } = useBook();
  const known = questions.find((q) => q.text === text);
  const run = (q: string) => search(ix, q, method, (d) => !clean || !corpus.find((p) => p.id === d.id)!.replacedBy);
  const asked = help && known ? known.rewrite : text;
  const hits = run(asked).slice(0, k);
  const useful = (doc: number) => (known?.grades[corpus[doc].id] ?? 0) > 0;
  const all = questions.map((q) => {
    const g = run(help ? q.rewrite : q.text).map((h) => q.grades[corpus[h.doc].id] ?? 0);
    const rated = Object.values(q.grades);
    return { p: precisionAt(g, k), r: recallAt(g, k, rated.length), m: reciprocalRank(g.slice(0, k)), n: ndcgAt(g, k, rated) };
  });
  const recall = mean(all.map((a) => a.r));
  const ndcg = mean(all.map((a) => a.n));
  const oldFirst = questions.filter((q) => { const h = run(help ? q.rewrite : q.text)[0]; return h && corpus[h.doc].replacedBy; }).length;
  const goals = [
    { name: `Recall@${k}, all six questions`, value: percent(recall, 0), goal: "80% or more", ok: recall >= 0.8 },
    { name: "Replaced bulletins in first place", value: String(oldFirst), goal: "None", ok: oldFirst === 0 },
    { name: "Results sent to the model", value: String(k), goal: "4 or fewer", ok: k <= 4 },
  ];
  const won = goals.every((g) => g.ok);
  useEffect(() => { if (won) finish(id); }, [won, id, finish]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const data = useMemo(() => ({ spots: ix.spots, names: corpus.map((p) => p.id), query: place(ix, asked), hits: hits.map((h) => h.doc), useful: corpus.map((_, i) => useful(i)), old: corpus.map((p) => Boolean(p.replacedBy)), hidden: corpus.map((p) => clean && Boolean(p.replacedBy)) }), [ix, asked, method, k, clean]);
  return (
    <>
      <div className="mz-two">
        <Scene make={() => import("@/lib/scenes/space")} data={data} label={`20 documents as points. Found: ${hits.map((h) => corpus[h.doc].id).join(", ") || "nothing"}.`}><Badge>Real search, made-up documents</Badge><Caption>Close together means similar wording. Mint: useful. Rose: replaced.</Caption></Scene>
        <div className="mz-stack">
          <div className="mz-tabs">{questions.map((q) => <button key={q.id} type="button" aria-pressed={q.text === text} onClick={() => setText(q.text)}>{q.text}</button>)}</div>
          <label className="mz-text"><span>Or type your own</span><input id="mz-question" value={text} maxLength={120} onChange={(e) => setText(e.target.value)} /></label>
          <Pick label="How to search" options={methods} value={method} onPick={setMethod} />
          <Slide label="Results sent to the model (k)" value={k} min={1} max={8} onChange={setK} />
          <Switch label="Let the Listener rewrite the question first" what={help && known ? `Searching for: ${known.rewrite}` : "Turns workshop talk into the words of a manual."} on={help} onChange={setHelp} />
          <Switch label="Hide replaced documents" on={clean} onChange={setClean} />
        </div>
      </div>
      <Goals list={[...goals, { name: "Ranking quality (nDCG)", value: ndcg.toFixed(2) }]} />
      <ol className="mz-hits">
        {hits.map((h) => { const p = corpus[h.doc]; const g = known?.grades[p.id] ?? 0; return <li key={p.id} data-tone={p.replacedBy ? "bad" : g ? "good" : undefined}><strong>{p.title}</strong><small>{p.id}, {p.issued}{p.replacedBy ? `, replaced by ${p.replacedBy}` : ""}</small><p>{p.text}</p><em>{p.replacedBy ? "Outdated" : !known ? "Not graded" : g === 2 ? "Answers it" : g ? "Helps" : "Clutter"}</em></li>; })}
        {!hits.length && <li><p>Nothing matches. Try other words.</p></li>}
      </ol>
      {known && <p className="mz-note" data-tone={hits[0] && corpus[hits[0].doc].replacedBy ? "bad" : undefined}><strong>{hits[0] && corpus[hits[0].doc].replacedBy ? "The model reads an old bulletin first and says: replace the body control module." : "About this question."}</strong> {known.note}</p>}
    </>
  );
}
