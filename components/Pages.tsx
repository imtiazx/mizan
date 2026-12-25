import Link from "next/link";
import type { ReactNode } from "react";
import { mizan, next } from "@/content";
import { book, chapters } from "@/content/book";
import { metrics } from "@/content/metrics";
import { base } from "@/lib/site";
import { chapterMinutes } from "@/lib/book";
import { Atlas } from "./Atlas";
import { Balance } from "./Balance";
import { CarWindow } from "./CarWindow";

const files = [
  ["requests.csv", "3,000 simulated workshop cases, one line each"], ["library.csv", "20 service documents"], ["questions.csv", "6 questions with graded answers"], ["sorter.csv", "900 repair cases with scores, two regions"],
  ["judge.csv", "240 claims, engineers and two AI judges"], ["confidence.csv", "1,200 answers with stated confidence"], ["trials.csv", "30 tasks, 8 tries each"], ["fleet.csv", "240 cars, 60 of them keep coming back"],
];

export function Home({ heading }: { heading: ReactNode }) {
  const hours = Math.round(chapters.reduce((a, c) => a + chapterMinutes(c), 0) / 60);
  return (
    <main id="main" className="page">
      <header className="wrap case-head">
        {heading}
        <p className="case-line">{mizan.line}</p>
        <p className="lead">{mizan.lead}</p>
      </header>
      <div className="wrap mz"><Balance /></div>
      <section className="wrap mz mz-shelf-books">
        <h2>One industry at a time, properly.</h2>
        <div className="mz-first">
          <CarWindow />
          <div>
            <p className="mz-tag">{book.name}</p>
            <h3>{book.title}</h3>
            <p className="lead">{book.line}</p>
            <p className="mz-soft">{chapters.length} chapters, about {hours} hours, saved as you go. Language model, search, classifier, agent and a team of agents, all inside one problem.</p>
            <Link className="btn" href="/automotive">Open the book</Link>
          </div>
        </div>
        <h3 className="mz-later-title">Next on the shelf</h3>
        <ul className="mz-soon">{next.map((x) => <li key={x.name}><span className="mz-tag">{x.name}</span><strong>{x.line}</strong><span>{x.about}</span><small>Not written yet</small></li>)}</ul>
      </section>
      <section className="wrap mz mz-more">
        <div>
          <h2>Which metric, when?</h2>
          <p className="lead">{metrics.length} metrics with their formula, a calculator, and the way each of them can fool you.</p>
          <Link className="btn" href="/metrics">Find a metric</Link>
        </div>
        <div>
          <h2>Take the data.</h2>
          <p className="lead">The numbers in the book come from these files. Check my work, or break it.</p>
          <ul>{files.map(([f, what]) => <li key={f}><a href={`${base}/data/${f}`} download>{f}</a><span>{what}</span></li>)}</ul>
        </div>
      </section>
      <p className="wrap mz mz-honest">{mizan.honest}</p>
    </main>
  );
}

export function MetricsPage({ heading }: { heading: ReactNode }) {
  return (
    <>
      <header className="wrap case-head">
        {heading}
        <p className="case-line">Every number has a way of lying to you.</p>
        <p className="lead">Say what you are testing and what worries you. The sky shows which metrics can help.</p>
      </header>
      <Atlas />
    </>
  );
}
