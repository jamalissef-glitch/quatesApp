import type { Quote } from "./types";

/** The text the copy button puts on the clipboard: "text" — author */
export function formatForCopy(quote: Pick<Quote, "text" | "author">): string {
  return quote.author ? `"${quote.text}" — ${quote.author}` : `"${quote.text}"`;
}
