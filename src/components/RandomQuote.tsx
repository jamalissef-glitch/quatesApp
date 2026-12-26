"use client";
// useState remembers which quote is showing. Clicking "Show another"
// changes that state, and React re-renders just this component.
import { useState } from "react";
import { formatForCopy } from "@/lib/format";
import type { Quote } from "@/lib/types";
import { CopyButton } from "./CopyButton";

type Props = {
  quotes: Pick<Quote, "id" | "text" | "author" | "source">[];
  initialIndex: number; // picked on the server, so server and browser agree
};

export function RandomQuote({ quotes, initialIndex }: Props) {
  const [index, setIndex] = useState(initialIndex);
  const quote = quotes[index] ?? quotes[0];
  if (!quote) return null;

  function showAnother() {
    if (quotes.length < 2) return;
    // Pick any other quote, never the same one twice in a row.
    const step = 1 + Math.floor(Math.random() * (quotes.length - 1));
    setIndex((i) => (i + step) % quotes.length);
  }

  return (
    <section
      aria-label="Random quote"
      className="mb-8 rounded-xl bg-gradient-to-br from-amber-50 to-orange-100 p-6 dark:from-amber-950/40 dark:to-orange-950/40"
    >
      <blockquote data-random-quote={quote.id} className="font-serif text-2xl leading-snug">
        “{quote.text}”
      </blockquote>
      {quote.author && (
        <p className="mt-3 text-sm text-zinc-700 dark:text-zinc-300">
          — {quote.author}
          {quote.source && <span className="italic">, {quote.source}</span>}
        </p>
      )}
      <div className="mt-4 flex items-center gap-4">
        {quotes.length > 1 && (
          <button
            type="button"
            onClick={showAnother}
            className="rounded-md bg-white/70 px-3 py-1.5 text-sm font-medium hover:bg-white dark:bg-zinc-900/60 dark:hover:bg-zinc-900"
          >
            Show another
          </button>
        )}
        <CopyButton text={formatForCopy(quote)} />
      </div>
    </section>
  );
}
