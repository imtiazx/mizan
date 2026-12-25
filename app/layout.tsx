import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Foot } from "@/components/Foot";
import { Nav } from "@/components/Nav";
import { mizan } from "@/content";
import { url } from "@/lib/site";
import "./globals.css";
import "./mizan.css";

const mona = localFont({
  src: "../public/fonts/mona-sans-latin.woff2",
  weight: "200 900",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
  variable: "--font",
  display: "swap",
});

const description = "A hands-on lab for generative AI: deliver a whole project, from the first complaint to a year in production.";
export const metadata: Metadata = {
  metadataBase: new URL("https://imtiazx.com"),
  title: { default: "Mizan | imtiazx", template: "%s | imtiazx" },
  description,
  alternates: { canonical: url },
  openGraph: { type: "website", siteName: "imtiazx", url, title: mizan.line, description },
  twitter: { card: "summary_large_image", creator: "@Web3Gen0" },
};
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffeee1" },
    { media: "(prefers-color-scheme: dark)", color: "#070405" },
  ],
};

// The portfolio saves the theme under the same name on the same domain, so both always match.
const theme = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={mona.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Nav />
        {children}
        <Foot />
      </body>
    </html>
  );
}
