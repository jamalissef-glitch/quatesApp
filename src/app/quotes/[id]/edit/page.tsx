import { Suspense } from "react";
import { notFound } from "next/navigation";
import { updateQuoteAction } from "@/app/actions";
import { DeleteButton } from "@/components/DeleteButton";
import { QuoteForm } from "@/components/QuoteForm";
import { getQuote } from "@/lib/quotes-store";

// [id] in the folder name makes this a dynamic route: /quotes/abc/edit
// gives params = { id: "abc" }. params is a Promise, so it's awaited.
export default function EditQuotePage(props: PageProps<"/quotes/[id]/edit">) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <h1 className="mb-6 text-3xl font-semibold">Edit quote</h1>
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <EditForm params={props.params} />
      </Suspense>
    </main>
  );
}

async function EditForm({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const quote = await getQuote(id);
  if (!quote) notFound();

  return (
    <>
      <QuoteForm
        // A new key whenever the saved quote changes, so the form is rebuilt
        // from the new values instead of keeping the old ones.
        key={quote.updatedAt}
        action={updateQuoteAction.bind(null, quote.id)}
        submitLabel="Save changes"
        initial={{
          text: quote.text,
          author: quote.author ?? "",
          source: quote.source ?? "",
          tags: quote.tags.join(", "),
          notes: quote.notes ?? "",
          status: quote.status,
        }}
      />
      <hr className="my-8 border-zinc-200 dark:border-zinc-800" />
      <DeleteButton id={quote.id} />
    </>
  );
}
