import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quotes",
  description: "Save and find quotes",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <a href="#content" className="skip-link z-10 rounded-md bg-white px-3 py-2 text-sm shadow dark:bg-zinc-900">
          Skip to content
        </a>
        <nav className="border-b border-zinc-200 bg-white/70 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="mx-auto flex max-w-3xl items-center px-4 py-3">
            <Link href="/" className="font-serif text-lg font-semibold">
              “Quotes”
            </Link>
          </div>
        </nav>
        <div id="content" className="flex flex-1 flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
