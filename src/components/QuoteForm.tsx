"use client";
// A client component because it uses useActionState to show validation
// errors and a "Saving…" state without a full page reload.
import { useActionState, useLayoutEffect, useState } from "react";
import Link from "next/link";
import type { QuoteFormState, QuoteFormValues } from "@/lib/quote-form";
import { STATUSES, STATUS_LABELS } from "@/lib/types";

type Props = {
  action: (prev: QuoteFormState, formData: FormData) => Promise<QuoteFormState>;
  initial?: Partial<QuoteFormValues>;
  submitLabel: string;
};

const inputClass =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900";

// Next.js keeps recently visited pages alive but hidden (React <Activity>),
// including whatever was typed into their forms. Without this, leaving with
// Cancel and coming back would show the discarded text, ready to be saved.
//
// A layout effect's cleanup runs when the page is hidden. Bumping `visit`
// then gives FormFields a new key, so React throws the old form away and
// builds a fresh one from the saved values: typed text and any old error
// message are gone the next time the page is shown.
export function QuoteForm(props: Props) {
  const [visit, setVisit] = useState(0);
  useLayoutEffect(() => () => setVisit((v) => v + 1), []);
  return <FormFields key={visit} {...props} />;
}

function FormFields({ action, initial = {}, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  // After an error, show what was typed; otherwise the starting values.
  const v = { ...initial, ...state.values };

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
          {state.error}
        </p>
      )}

      <label className="block">
        <span className="text-sm font-medium">Quote *</span>
        <textarea name="text" rows={4} defaultValue={v.text} className={inputClass} autoFocus />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium">Author</span>
          <input name="author" defaultValue={v.author} className={inputClass} />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Source</span>
          <input name="source" defaultValue={v.source} placeholder="Book, film, URL…" className={inputClass} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium">Tags</span>
          <input name="tags" defaultValue={v.tags} placeholder="stoicism, work" className={inputClass} />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Status</span>
          <select name="status" defaultValue={v.status ?? "not-started"} className={inputClass}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-medium">Notes</span>
        <textarea name="notes" rows={3} defaultValue={v.notes} className={inputClass} />
      </label>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
        <Link href="/" className="text-sm text-zinc-600 hover:underline dark:text-zinc-400">
          Cancel
        </Link>
      </div>
    </form>
  );
}
