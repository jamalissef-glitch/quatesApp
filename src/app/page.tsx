import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Filters } from "@/components/Filters";
import { QuoteCard } from "@/components/QuoteCard";
import { RandomQuote } from "@/components/RandomQuote";
import { filterOptions, filterQuotes, hasFilters, parseFilters } from "@/lib/filter";
import { getQuotes } from "@/lib/quotes-store";

// Runs at request time (getQuotes already waited for the request).
function randomIndex(length: number) {
  return Math.floor(Math.random() * length);
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function Home(props: PageProps<"/">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Quotes</h1>
        <Link
          href="/quotes/new"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Add quote
        </Link>
      </header>
      <Suspense fallback={<p className="text-zinc-500">Loading quotes…</p>}>
        <QuoteList searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

// Search and filters come from the URL, so back, refresh and bookmarks keep them.
async function QuoteList({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const quotes = await getQuotes();
  const shown = filterQuotes(quotes, filters);
  const active = hasFilters(filters);

  if (quotes.length === 0) {
    return (
      <EmptyState title="No quotes yet" body="Save the first quote that made you stop and think.">
        <Link href="/quotes/new" className="font-medium underline">
          Add your first quote
        </Link>
      </EmptyState>
    );
  }

  return (
    <>
      <RandomQuote
        quotes={quotes.map(({ id, text, author, source }) => ({ id, text, author, source }))}
        initialIndex={randomIndex(quotes.length)}
      />
      {/* key: re-create the form when the URL changes, so its fields show the new values */}
      <Filters key={JSON.stringify(filters)} values={filters} options={filterOptions(quotes)} active={active} />
      <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
        {active ? `${shown.length} of ${quotes.length} quotes` : `${quotes.length} ${quotes.length === 1 ? "quote" : "quotes"}`}
      </p>
      {shown.length === 0 && (
        <EmptyState title="No matches" body="No quote matches this search and these filters.">
          <Link href="/" className="font-medium underline">
            Clear search and filters
          </Link>
        </EmptyState>
      )}
      <ul className="space-y-4">
        {shown.map((quote) => (
          <li key={quote.id}>
            <QuoteCard quote={quote} />
          </li>
        ))}
      </ul>
    </>
  );
}

function EmptyState(props: { title: string; body: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
      <h2 className="text-lg font-semibold">{props.title}</h2>
      <p className="mt-1 mb-4 text-sm text-zinc-600 dark:text-zinc-400">{props.body}</p>
      {props.children}
    </div>
  );
}
