import { repo } from "@/lib/site";

/** The last line of every page, with the way back to the portfolio. */
export function Foot() {
  return (
    <footer className="wrap foot">
      <p>A hobby project by <a href="/">Imtiaz</a>. Fictional companies, simulated AI, real maths.</p>
      <p><a href="/lab">More from the Lab</a><a href={repo}>Code on GitHub</a></p>
    </footer>
  );
}
