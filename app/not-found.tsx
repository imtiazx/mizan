import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="page">
      <div className="wrap case-head">
        <h1>No trouble found.</h1>
        <p className="lead">No page either. It may come back when it is cold.</p>
        <div className="actions"><Link className="btn" href="/">Back to Mizan</Link></div>
      </div>
    </main>
  );
}
