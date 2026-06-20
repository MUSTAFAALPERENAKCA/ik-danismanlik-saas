"use client";

import { useTransition } from "react";
import { updateApplicationStatus } from "../../actions";

const STATUSES = ["aday", "shortlist", "gorusme", "teklif", "kabul", "red", "ise-baslama"] as const;

export default function StatusSelect({
  applicationId,
  status,
}: {
  applicationId: string;
  status: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <select
      defaultValue={status}
      disabled={isPending}
      onChange={(e) =>
        startTransition(() =>
          updateApplicationStatus(applicationId, e.target.value as (typeof STATUSES)[number]),
        )
      }
      className="rounded border p-1 text-xs"
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
