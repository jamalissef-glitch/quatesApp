// A server component. next/form's <Form action="/"> turns the fields into
// URL search params (/?q=...&tag=...) and navigates without a full reload.
import Form from "next/form";
import Link from "next/link";
import type { Filters as FilterValues } from "@/lib/filter";
import { STATUSES, STATUS_LABELS } from "@/lib/types";

type Props = {
  values: FilterValues;
  options: { authors: string[]; sources: string[]; tags: string[] };
  active: boolean;
};

const field =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900";

export function Filters({ values, options, active }: Props) {
  return (
    <Form action="/" className="mb-6 space-y-3" role="search">
      <div className="flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={values.q}
          placeholder="Search text, author, source, tags, notes…"
          aria-label="Search"
          className={field}
        />
        <button
          type="submit"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Search
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Select name="author" label="Author" value={values.author} items={options.authors} />
        <Select name="source" label="Source" value={values.source} items={options.sources} />
        <Select name="tag" label="Tag" value={values.tag} items={options.tags} format={(t) => `#${t}`} />
        <select name="status" aria-label="Filter by status" defaultValue={values.status ?? ""} className={field}>
          <option value="">Any status</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>
      {active && (
        <Link href="/" className="inline-block text-sm text-zinc-600 underline dark:text-zinc-400">
          Clear search and filters
        </Link>
      )}
    </Form>
  );
}

function Select(props: {
  name: string;
  label: string;
  value?: string;
  items: string[];
  format?: (v: string) => string;
}) {
  return (
    <select name={props.name} aria-label={`Filter by ${props.label.toLowerCase()}`} defaultValue={props.value ?? ""} className={field}>
      <option value="">Any {props.label.toLowerCase()}</option>
      {props.items.map((item) => (
        <option key={item} value={item}>
          {props.format ? props.format(item) : item}
        </option>
      ))}
    </select>
  );
}
