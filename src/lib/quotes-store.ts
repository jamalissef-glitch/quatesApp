// Reads and writes data/quotes.json. Server only: it uses the file system,
// which does not exist in the browser.
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import type { Quote, QuoteInput } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "quotes.json");
const TMP_FILE = DATA_FILE + ".tmp";

function sampleQuotes(): Quote[] {
  const now = new Date().toISOString();
  const make = (q: Omit<Quote, "id" | "createdAt" | "updatedAt">): Quote => ({
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    ...q,
  });
  return [
    make({
      text: "We suffer more often in imagination than in reality.",
      author: "Seneca",
      source: "Letters from a Stoic",
      tags: ["stoicism"],
      status: "in-progress",
    }),
    make({
      text: "The best way out is always through.",
      author: "Robert Frost",
      source: "A Servant to Servants",
      tags: ["courage", "work"],
      status: "not-started",
    }),
    make({
      text: "What we do now echoes in eternity.",
      author: "Marcus Aurelius",
      tags: ["stoicism", "work"],
      notes: "Popularised by the film Gladiator.",
      status: "done",
    }),
  ];
}

async function readAll(): Promise<Quote[]> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as Quote[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      // First run: create the file with a few samples.
      const seeded = sampleQuotes();
      await writeAll(seeded);
      return seeded;
    }
    throw err;
  }
}

// Safe saving: write a temporary file, then rename it over the real one.
// A rename is all-or-nothing, so a crash can't leave half a file.
async function writeAll(quotes: Quote[]): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(TMP_FILE, JSON.stringify(quotes, null, 2) + "\n", "utf8");
  await rename(TMP_FILE, DATA_FILE);
}

// Run writes one after another, so two quick saves can't overwrite each other.
let queue: Promise<unknown> = Promise.resolve();
function serialize<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task, task);
  queue = result.catch(() => undefined);
  return result;
}

/** All quotes, newest first. */
export async function getQuotes(): Promise<Quote[]> {
  await connection(); // always read fresh data at request time, never at build time
  const quotes = await readAll();
  return quotes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getQuote(id: string): Promise<Quote | undefined> {
  await connection();
  const quotes = await readAll();
  return quotes.find((q) => q.id === id);
}

export function createQuote(input: QuoteInput): Promise<Quote> {
  return serialize(async () => {
    const quotes = await readAll();
    const now = new Date().toISOString();
    const quote: Quote = { id: crypto.randomUUID(), ...input, createdAt: now, updatedAt: now };
    quotes.push(quote);
    await writeAll(quotes);
    return quote;
  });
}

export function updateQuote(id: string, changes: Partial<QuoteInput>): Promise<Quote | undefined> {
  return serialize(async () => {
    const quotes = await readAll();
    const index = quotes.findIndex((q) => q.id === id);
    if (index === -1) return undefined;
    const updated: Quote = { ...quotes[index], ...changes, updatedAt: new Date().toISOString() };
    quotes[index] = updated;
    await writeAll(quotes);
    return updated;
  });
}

export function deleteQuote(id: string): Promise<boolean> {
  return serialize(async () => {
    const quotes = await readAll();
    const remaining = quotes.filter((q) => q.id !== id);
    if (remaining.length === quotes.length) return false;
    await writeAll(remaining);
    return true;
  });
}
