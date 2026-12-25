"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Rich } from "./bits";
import { useFold, type Kind } from "./view";

export const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const up = "M5 12.5l5-5 5 5", down = "M5 7.5l5 5 5-5", grow = "M12 4h4v4M8 16H4v-4M16 4l-5 5M4 16l5-5", shrink = "M15 9h-4V5M5 11h4v4M11 9l5-5M9 11l-5 5";

/** Every box in the book: a head that says what it is, and buttons to fold it or to fill the screen with it. */
export function Frame({ id, kind, label, title, tag, done, cap, children, big = true }: { id: string; kind: Kind; label: string; title: string; tag?: string; done?: boolean; cap?: string; children: ReactNode; big?: boolean }) {
  const [shut, turn] = useFold(id, kind);
  const [full, setFull] = useState(false);
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!full) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    document.documentElement.classList.add("locked");
    addEventListener("keydown", key);
    const button = back.current;
    return () => { document.documentElement.classList.remove("locked"); removeEventListener("keydown", key); button?.focus(); };
  }, [full]);
  return (
    <section className="mz-frame" data-kind={kind} data-shut={shut && !full} data-full={full} data-done={done} id={`x-${id}`} role={full ? "dialog" : undefined} aria-label={full ? title : undefined}>
      <header>
        <div>
          <p className="mz-kind">{label}{tag && <span>{tag}</span>}{done && <em>Done</em>}</p>
          <h3><Rich t={title} /></h3>
        </div>
        <div className="mz-frame-tools">
          {big && !shut && <button ref={back} type="button" aria-label={full ? "Back to the page" : "Fill the screen"} title={full ? "Back to the page (Esc)" : "Fill the screen"} onClick={() => setFull(!full)}><Icon d={full ? shrink : grow} /></button>}
          {!full && <button type="button" aria-expanded={!shut} aria-label={shut ? "Unfold" : "Fold"} title={shut ? "Unfold" : "Fold"} onClick={turn}><Icon d={shut ? down : up} /></button>}
        </div>
      </header>
      {(!shut || full) && <div className="mz-frame-body">{children}</div>}
      {cap && (!shut || full) && <footer><Rich t={cap} /></footer>}
    </section>
  );
}

/** A plain section that can be folded, for the cover. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const [shut, turn] = useFold(id);
  return (
    <section className="mz-how">
      <h2><button type="button" aria-expanded={!shut} onClick={turn}>{title}<Icon d={shut ? down : up} /></button></h2>
      {!shut && children}
    </section>
  );
}
