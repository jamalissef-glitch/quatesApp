// Search and filter logic. Pure functions: same input, same output, no I/O.
// That makes them easy to test (see filter.test.ts).
import { isStatus, type Quote, type Status } from "./types";

export type Filters = {
  q?: string; // free-text search
  author?: string;
  source?: string;
  tag?: string;
  status?: Status;
};

type RawParams = Record<string, string | string[] | undefined>;

/** Turns URL search params (?q=...&tag=...) into Filters, dropping empty values. */
export function parseFilters(params: RawParams): Filters {
  const first = (key: string) => {
    const v = params[key];
    const s = (Array.isArray(v) ? v[0] : v)?.trim();
    return s ? s : undefined;
  };
  const status = first("status");
  return {
    q: first("q"),
    author: first("author"),
    source: first("source"),
    tag: first("tag")?.toLowerCase(),
    status: isStatus(status) ? status : undefined,
  };
}

export function hasFilters(f: Filters): boolean {
  return Boolean(f.q || f.author || f.source || f.tag || f.status);
}

const same = (a: string | undefined, b: string) => a?.toLowerCase() === b.toLowerCase();

/**
 * Keeps quotes that match every filter. The search splits `q` into words;
 * each word must appear (ignoring case) in the text, author, source, tags or notes.
 */
export function filterQuotes(quotes: Quote[], f: Filters): Quote[] {
  const words = f.q?.toLowerCase().split(/\s+/).filter(Boolean) ?? [];

  return quotes.filter((quote) => {
    if (f.author && !same(quote.author, f.author)) return false;
    if (f.source && !same(quote.source, f.source)) return false;
    if (f.tag && !quote.tags.includes(f.tag.toLowerCase())) return false;
    if (f.status && quote.status !== f.status) return false;

    if (words.length > 0) {
      const haystack = [quote.text, quote.author, quote.source, quote.notes, ...quote.tags]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!words.every((w) => haystack.includes(w))) return false;
    }
    return true;
  });
}

/** Distinct authors, sources and tags, sorted, for the filter dropdowns. */
export function filterOptions(quotes: Quote[]) {
  const sorted = (values: (string | undefined)[]) =>
    [...new Set(values.filter((v): v is string => Boolean(v)))].sort((a, b) => a.localeCompare(b));
  return {
    authors: sorted(quotes.map((q) => q.author)),
    sources: sorted(quotes.map((q) => q.source)),
    tags: sorted(quotes.flatMap((q) => q.tags)),
  };
}
