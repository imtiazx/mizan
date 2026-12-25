"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { chapters } from "@/content/book";
import { Icon } from "./Frame";
import { useView } from "./view";

const titleOf = (key: string) => { const [c, p] = key.split("-").map(Number); const ch = chapters[c - 1]; return ch ? `${c}.${p} ${ch.pages[p - 1].t}` : "The whole book"; };
const order = (a: string, b: string) => { const n = (k: string) => { const [c, p] = k.split("-").map(Number); return c ? c * 100 + p : 0; }; return n(a) - n(b); };
export const allNotes = (notes: Record<string, string>) => Object.keys(notes).sort(order).map((k) => `## ${titleOf(k)}\n\n${notes[k].trim()}\n`).join("\n");

/** The notebook on the right. One sheet per page of the book, plus a list of all of them. */
export function Notebook({ page }: { page: string }) {
  const { view, set, notes, write, sheet, setSheet } = useView();
  const [list, setList] = useState(false);
  const [said, setSaid] = useState("");
  const keys = Object.keys(notes).sort(order);
  const tell = (x: string) => { setSaid(x); setTimeout(() => setSaid(""), 2200); };
  const text = `# My notes on Mizan, Automotive\n\n${allNotes(notes)}`;
  const copy = async () => { try { await navigator.clipboard.writeText(text); tell("Copied"); } catch { tell("Copying is blocked here"); } };
  const save = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
    a.download = "mizan-notes.md";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  // The left edge can be dragged to make the notebook wider.
  const from = useRef<{ x: number; w: number } | null>(null);
  const grab = (e: PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = { x: e.clientX, w: view.wide }; };
  const pull = (e: PointerEvent) => { if (from.current) set({ wide: Math.round(Math.max(260, Math.min(560, from.current.w + from.current.x - e.clientX))) }); };
  return (
    <aside className="mz-notes" data-sheet={sheet === "notes"} aria-label="Notebook">
      <div className="mz-notes-edge" role="separator" aria-orientation="vertical" aria-label="Width of the notebook" tabIndex={0} onPointerDown={grab} onPointerMove={pull} onPointerUp={() => { from.current = null; }} onKeyDown={(e) => { const d = e.key === "ArrowLeft" ? 20 : e.key === "ArrowRight" ? -20 : 0; if (d) set((v) => ({ wide: Math.max(260, Math.min(560, v.wide + d)) })); }} />
      <header>
        <h2>Notebook</h2>
        <button type="button" aria-label="Close the notebook" title="Close" onClick={() => { set({ notes: false }); setSheet(null); }}><Icon d="M5 5l10 10M15 5L5 15" /></button>
      </header>
      <div className="mz-tabs"><button type="button" aria-pressed={!list} onClick={() => setList(false)}>This page</button><button type="button" aria-pressed={list} onClick={() => setList(true)}>All ({keys.length})</button></div>
      {!list ? (
        <>
          <p className="mz-soft">{titleOf(page)}</p>
          <textarea id="mz-note" aria-label={`Notes on ${titleOf(page)}`} value={notes[page] ?? ""} onChange={(e) => write(page, e.target.value)} placeholder={"Write anything.\n\nOr select a sentence in the book and press “Add to notes”."} />
        </>
      ) : keys.length ? (
        <ul>{keys.map((k) => <li key={k}><a href={`#${k}`}>{titleOf(k)}</a><p>{notes[k]}</p></li>)}</ul>
      ) : <p className="mz-soft">Nothing yet. Your notes from every page will be listed here.</p>}
      <footer>
        <button type="button" className="mz-ghost" disabled={!keys.length} onClick={copy}>Copy all</button>
        <button type="button" className="mz-ghost" disabled={!keys.length} onClick={save}>Download</button>
        <span role="status">{said || "Saved in this browser"}</span>
      </footer>
    </aside>
  );
}

/** Appears above a selected sentence and puts it into the notebook. */
export function Clip({ page }: { page: string }) {
  const { set, write, setSheet } = useView();
  const [spot, setSpot] = useState<{ x: number; y: number; t: string } | null>(null);
  useEffect(() => {
    const look = () => {
      const s = getSelection();
      const t = s?.toString().replace(/\s+/g, " ").trim() ?? "";
      const home = s?.anchorNode?.parentElement?.closest(".mz-page");
      if (!s || s.isCollapsed || t.length < 8 || !home) return setSpot(null);
      const r = s.getRangeAt(0).getBoundingClientRect();
      setSpot({ x: Math.max(90, Math.min(innerWidth - 90, r.left + r.width / 2)), y: Math.max(130, r.top) + scrollY, t });
    };
    const end = () => setTimeout(look, 10);
    const gone = () => { if (getSelection()?.isCollapsed) setSpot(null); };
    addEventListener("pointerup", end);
    addEventListener("keyup", end);
    document.addEventListener("selectionchange", gone);
    return () => { removeEventListener("pointerup", end); removeEventListener("keyup", end); document.removeEventListener("selectionchange", gone); };
  }, []);
  if (!spot) return null;
  return (
    <button type="button" className="mz-clip" style={{ left: spot.x, top: spot.y }} onPointerDown={(e) => e.preventDefault()}
      onClick={() => { write(page, (was) => `${was ? `${was.trimEnd()}\n\n` : ""}> ${spot.t}\n`); set({ notes: true }); if (innerWidth < 1180) setSheet("notes"); getSelection()?.removeAllRanges(); setSpot(null); }}>
      Add to notes
    </button>
  );
}
