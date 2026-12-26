"use client";
// A client component: it reacts to the user picking an option (onChange),
// which only works in the browser. It calls a Server Action to save.
import { useOptimistic, useTransition } from "react";
import { setStatusAction } from "@/app/actions";
import { STATUSES, STATUS_LABELS, type Status } from "@/lib/types";

const colors: Record<Status, string> = {
  "not-started": "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200",
  "in-progress": "bg-blue-100 text-blue-900 dark:bg-blue-900/50 dark:text-blue-100",
  done: "bg-green-100 text-green-900 dark:bg-green-900/50 dark:text-green-100",
};

export function StatusSelect({ id, status }: { id: string; status: Status }) {
  // useOptimistic shows the new value immediately, before the server confirms.
  const [shown, setShown] = useOptimistic(status);
  const [pending, startTransition] = useTransition();

  return (
    <select
      aria-label="Status"
      data-status={shown}
      value={shown}
      disabled={pending}
      onChange={(e) => {
        const next = e.target.value as Status;
        startTransition(async () => {
          setShown(next);
          await setStatusAction(id, next);
        });
      }}
      className={`cursor-pointer rounded-full border-0 px-2 py-0.5 text-xs font-medium ${colors[shown]}`}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {STATUS_LABELS[s]}
        </option>
      ))}
    </select>
  );
}
