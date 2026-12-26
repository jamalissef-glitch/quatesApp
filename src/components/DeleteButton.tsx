"use client";
// Two-step delete: the first click asks "Delete this quote?", the second
// click deletes. useState remembers which step we're on.
import { useLayoutEffect, useState, useTransition } from "react";
import { deleteQuoteAction } from "@/app/actions";

export function DeleteButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  // Close the "Delete this quote?" question when the page is hidden, so it
  // isn't still waiting for a click when you come back (see QuoteForm).
  useLayoutEffect(() => () => setConfirming(false), []);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950"
      >
        Delete quote
      </button>
    );
  }

  return (
    <div role="group" aria-label="Confirm delete" className="flex flex-wrap items-center gap-3">
      <span className="text-sm">Delete this quote? This can&apos;t be undone.</span>
      <button
        type="button"
        data-confirm-delete
        disabled={pending}
        onClick={() => startTransition(() => deleteQuoteAction(id))}
        className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
      >
        {pending ? "Deleting…" : "Yes, delete"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
      >
        Keep it
      </button>
    </div>
  );
}
