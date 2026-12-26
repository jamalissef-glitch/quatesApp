import Link from "next/link";
import type { Quote } from "@/lib/types";
import { formatForCopy } from "@/lib/format";
import { CopyButton } from "./CopyButton";
import { StatusSelect } from "./StatusSelect";

export function QuoteCard({ quote }: { quote: Quote }) {
  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <blockquote className="text-lg leading-relaxed">“{quote.text}”</blockquote>
      {(quote.author || quote.source) && (
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          — {quote.author ?? "Unknown"}
          {quote.source && <span className="italic">, {quote.source}</span>}
        </p>
      )}
      {quote.notes && (
        <p className="mt-3 border-l-2 border-zinc-300 pl-3 text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
          {quote.notes}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <StatusSelect id={quote.id} status={quote.status} />
        {quote.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
            #{tag}
          </span>
        ))}
        <span className="ml-auto" />
        <CopyButton text={formatForCopy(quote)} />
        <Link
          href={`/quotes/${quote.id}/edit`}
          className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
          aria-label={`Edit quote: ${quote.text.slice(0, 40)}`}
        >
          Edit
        </Link>
      </div>
    </article>
  );
}
