// Turns submitted form fields into a QuoteInput. Pure functions, no I/O.
import { isStatus, type QuoteInput } from "./types";

/** "Work, stoicism ,work" -> ["work", "stoicism"] */
export function parseTags(raw: string): string[] {
  const tags = raw
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 0);
  return [...new Set(tags)];
}

// The raw text of each field, so the form can show it again after an error.
export type QuoteFormValues = {
  text: string;
  author: string;
  source: string;
  tags: string;
  notes: string;
  status: string;
};

export type QuoteFormState = { error?: string; values?: QuoteFormValues };

export function readFormValues(formData: FormData): QuoteFormValues {
  const get = (name: string) => {
    const v = formData.get(name);
    return typeof v === "string" ? v : "";
  };
  return {
    text: get("text"),
    author: get("author"),
    source: get("source"),
    tags: get("tags"),
    notes: get("notes"),
    status: get("status"),
  };
}

export function parseQuoteForm(
  values: QuoteFormValues,
): { ok: true; input: QuoteInput } | { ok: false; error: string } {
  const text = values.text.trim();
  if (!text) return { ok: false, error: "Please enter the quote text." };

  const optional = (v: string) => v.trim() || undefined;
  return {
    ok: true,
    input: {
      text,
      author: optional(values.author),
      source: optional(values.source),
      notes: optional(values.notes),
      tags: parseTags(values.tags),
      status: isStatus(values.status) ? values.status : "not-started",
    },
  };
}
