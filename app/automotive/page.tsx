import type { Metadata } from "next";
import { Book } from "@/components/book/Book";
import { book } from "@/content/book";
import { url } from "@/lib/site";

export const metadata: Metadata = {
  title: "Automotive, Mizan",
  description: "A hands-on book: deliver a generative AI system for faults that come and go, from the first complaint to a year in production.",
  alternates: { canonical: `${url}/automotive` },
  openGraph: { url: `${url}/automotive`, title: book.title, description: book.line },
};

export default function Page() {
  return <main id="main" className="page"><Book /></main>;
}
