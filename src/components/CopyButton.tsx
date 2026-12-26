"use client";
// A client component: the Clipboard API (navigator.clipboard) only exists
// in the browser.
import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 1500);
  }

  return (
    <button
      type="button"
      onClick={copy}
      data-copy-state={state}
      className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
    >
      <span aria-live="polite">{state === "copied" ? "Copied!" : state === "failed" ? "Copy failed" : "Copy"}</span>
    </button>
  );
}
