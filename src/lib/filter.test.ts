import { describe, expect, it } from "vitest";
import { filterOptions, filterQuotes, hasFilters, parseFilters } from "./filter";
import { parseQuoteForm, parseTags } from "./quote-form";
import type { Quote } from "./types";

const quote = (over: Partial<Quote> & Pick<Quote, "id" | "text">): Quote => ({
  tags: [],
  status: "not-started",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...over,
});

const quotes: Quote[] = [
  quote({ id: "seneca", text: "We suffer more often in imagination than in reality.", author: "Seneca", source: "Letters from a Stoic", tags: ["stoicism"], status: "in-progress" }),
  quote({ id: "frost", text: "The best way out is always through.", author: "Robert Frost", tags: ["courage", "work"] }),
  quote({ id: "marcus", text: "What we do now echoes in eternity.", author: "Marcus Aurelius", tags: ["stoicism", "work"], notes: "Seen in Gladiator", status: "done" }),
  quote({ id: "anon", text: "No author here." }),
];
const ids = (qs: Quote[]) => qs.map((q) => q.id);

describe("search", () => {
  it("ignores case", () => {
    expect(ids(filterQuotes(quotes, { q: "IMAGINATION" }))).toEqual(["seneca"]);
  });
  it("looks in author, source, tags and notes", () => {
    expect(ids(filterQuotes(quotes, { q: "frost" }))).toEqual(["frost"]);
    expect(ids(filterQuotes(quotes, { q: "letters" }))).toEqual(["seneca"]);
    expect(ids(filterQuotes(quotes, { q: "courage" }))).toEqual(["frost"]);
    expect(ids(filterQuotes(quotes, { q: "gladiator" }))).toEqual(["marcus"]);
  });
  it("requires every word to match somewhere", () => {
    expect(ids(filterQuotes(quotes, { q: "stoicism eternity" }))).toEqual(["marcus"]);
  });
  it("copes with quotes missing optional fields", () => {
    expect(ids(filterQuotes(quotes, { q: "author" }))).toEqual(["anon"]);
  });
});

describe("filters", () => {
  it("by author, ignoring case", () => {
    expect(ids(filterQuotes(quotes, { author: "seneca" }))).toEqual(["seneca"]);
  });
  it("by source", () => {
    expect(ids(filterQuotes(quotes, { source: "Letters from a Stoic" }))).toEqual(["seneca"]);
  });
  it("by tag", () => {
    expect(ids(filterQuotes(quotes, { tag: "work" }))).toEqual(["frost", "marcus"]);
  });
  it("by status", () => {
    expect(ids(filterQuotes(quotes, { status: "done" }))).toEqual(["marcus"]);
    expect(ids(filterQuotes(quotes, { status: "not-started" }))).toEqual(["frost", "anon"]);
  });
  it("combined with each other and with search", () => {
    expect(ids(filterQuotes(quotes, { tag: "stoicism", status: "in-progress" }))).toEqual(["seneca"]);
    expect(ids(filterQuotes(quotes, { tag: "work", q: "eternity" }))).toEqual(["marcus"]);
  });
  it("no filters returns everything", () => {
    expect(filterQuotes(quotes, {})).toHaveLength(quotes.length);
  });
  it("no matches returns an empty list", () => {
    expect(filterQuotes(quotes, { q: "zzz" })).toEqual([]);
    expect(filterQuotes(quotes, { tag: "work", status: "in-progress" })).toEqual([]);
  });
});

describe("parseFilters (URL params)", () => {
  it("drops empty values and invalid statuses", () => {
    const f = parseFilters({ q: "  ", author: "", tag: "Work", status: "bogus" });
    expect(f).toEqual({ q: undefined, author: undefined, source: undefined, tag: "work", status: undefined });
    expect(hasFilters(f)).toBe(true);
    expect(hasFilters(parseFilters({}))).toBe(false);
  });
  it("takes the first of repeated params", () => {
    expect(parseFilters({ status: ["done", "in-progress"] }).status).toBe("done");
  });
});

describe("filterOptions", () => {
  it("lists distinct sorted values", () => {
    expect(filterOptions(quotes)).toEqual({
      authors: ["Marcus Aurelius", "Robert Frost", "Seneca"],
      sources: ["Letters from a Stoic"],
      tags: ["courage", "stoicism", "work"],
    });
  });
});

describe("form parsing", () => {
  it("trims, lowercases and de-duplicates tags", () => {
    expect(parseTags(" Work, STOICISM ,work,, ")).toEqual(["work", "stoicism"]);
  });
  it("rejects empty or whitespace-only text", () => {
    const empty = { text: "  \n ", author: "", source: "", tags: "", notes: "", status: "" };
    expect(parseQuoteForm(empty).ok).toBe(false);
  });
  it("defaults status and drops blank optional fields", () => {
    const r = parseQuoteForm({ text: " Hi ", author: " ", source: "", tags: "", notes: "", status: "weird" });
    expect(r).toEqual({ ok: true, input: { text: "Hi", author: undefined, source: undefined, notes: undefined, tags: [], status: "not-started" } });
  });
});
