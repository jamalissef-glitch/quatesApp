// Shared types. Safe to import from both server and client components.

export const STATUSES = ["not-started", "in-progress", "done"] as const;

export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  done: "Done",
};

export function isStatus(value: unknown): value is Status {
  return typeof value === "string" && (STATUSES as readonly string[]).includes(value);
}

export type Quote = {
  id: string; // generated with crypto.randomUUID()
  text: string; // required: the only field you must fill in
  author?: string;
  source?: string; // book, film, URL...
  tags: string[]; // e.g. ["stoicism", "work"]; can be empty
  notes?: string; // your own thoughts
  status: Status; // defaults to "not-started"
  createdAt: string; // ISO date, set automatically
  updatedAt: string; // ISO date, set automatically
};

// What a form submits: everything except the automatic fields.
export type QuoteInput = Pick<Quote, "text" | "author" | "source" | "tags" | "notes" | "status">;
