import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import Nav from "@/components/Nav";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "CCDV Zero to Hero", template: "%s · CCDV Zero to Hero" },
  description: "Personal study site for the Claude Certified Developer – Foundations exam.",
  robots: { index: false, follow: false }, // personal use: keep it out of search engines
};

// Runs before first paint: applies the saved theme so there's no flash.
// Also applies the saved vibe (Spectrum = no attribute).
const themeScript = `(function(){try{var d=document.documentElement,t=localStorage.getItem("ccdv:theme"),v=localStorage.getItem("ccdv:vibe");if(t==="light"||t==="dark")d.setAttribute("data-theme",t);if(v==="colorful"||v==="midnight"||v==="minimal"||v==="classic"||v==="original"||v==="warm")d.setAttribute("data-vibe",v)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 btn btn-primary">
          Skip to content
        </a>
        <div className="top-strip" aria-hidden="true" />
        <Nav />
        <main id="main" className="flex-1">
          {children}
        </main>
        <footer className="border-t border-line mt-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
            <p className="label">Personal study notes · not affiliated with or endorsed by Anthropic</p>
            <nav className="flex gap-6 label">
              <Link className="prose-link" href="/privacy">
                Privacy
              </Link>
              <Link className="prose-link" href="/progress">
                Progress
              </Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
