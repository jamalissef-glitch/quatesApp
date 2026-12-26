import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <h1 className="mb-2 text-3xl font-semibold">Quote not found</h1>
      <p className="mb-6 text-zinc-600 dark:text-zinc-400">It may have been deleted.</p>
      <Link href="/" className="text-sm underline">
        Back to all quotes
      </Link>
    </main>
  );
}
