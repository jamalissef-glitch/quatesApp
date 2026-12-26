"use server";
// Server Actions: functions the browser can call, which run on the server.
// Every write to quotes.json goes through here.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createQuote, deleteQuote, updateQuote } from "@/lib/quotes-store";
import { parseQuoteForm, readFormValues, type QuoteFormState } from "@/lib/quote-form";
import { isStatus } from "@/lib/types";

// Refresh every page, not just "/". Next.js keeps recently visited pages
// (like an edit form) alive in the background; "layout" mode also clears the
// browser-side cache, so those pages can't keep showing old data.
function refreshAllPages() {
  revalidatePath("/", "layout");
}

export async function createQuoteAction(
  _prev: QuoteFormState,
  formData: FormData,
): Promise<QuoteFormState> {
  const values = readFormValues(formData);
  const parsed = parseQuoteForm(values);
  if (!parsed.ok) return { error: parsed.error, values };

  await createQuote(parsed.input);
  refreshAllPages();
  redirect("/");
}

// The edit page binds the quote id: updateQuoteAction.bind(null, id)
export async function updateQuoteAction(
  id: string,
  _prev: QuoteFormState,
  formData: FormData,
): Promise<QuoteFormState> {
  const values = readFormValues(formData);
  const parsed = parseQuoteForm(values);
  if (!parsed.ok) return { error: parsed.error, values };

  const updated = await updateQuote(id, parsed.input);
  if (!updated) return { error: "This quote no longer exists.", values };
  refreshAllPages();
  redirect("/");
}

export async function setStatusAction(id: string, status: string): Promise<void> {
  // Anything can POST to a Server Action, so check the value, not just the type.
  if (!isStatus(status)) throw new Error(`Invalid status: ${status}`);
  await updateQuote(id, { status });
  refreshAllPages();
}

export async function deleteQuoteAction(id: string): Promise<void> {
  await deleteQuote(id);
  refreshAllPages();
  redirect("/");
}
