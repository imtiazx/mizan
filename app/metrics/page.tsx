import type { Metadata } from "next";
import { MetricsPage } from "@/components/Pages";
import { url } from "@/lib/site";

export const metadata: Metadata = {
  title: "Metrics, Mizan",
  description: "Which evaluation metric fits which problem, with formulas, calculators and the way each one can mislead.",
  alternates: { canonical: `${url}/metrics` },
  openGraph: { url: `${url}/metrics`, title: "Every number has a way of lying to you.", description: "Which evaluation metric, when, and how it can fool you." },
};

export default function Page() {
  return <main id="main" className="page"><MetricsPage heading={<h1>Metrics</h1>} /></main>;
}
