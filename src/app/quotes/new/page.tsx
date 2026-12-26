import { createQuoteAction } from "@/app/actions";
import { QuoteForm } from "@/components/QuoteForm";

export default function NewQuotePage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <h1 className="mb-6 text-3xl font-semibold">Add a quote</h1>
      <QuoteForm action={createQuoteAction} submitLabel="Save quote" />
    </main>
  );
}
