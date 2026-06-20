"use client";

import { useTransition } from "react";
import { updateApplicationStatus } from "../../actions";

const STATUSES = [
  { value: "aday", label: "Aday" },
  { value: "shortlist", label: "Shortlist" },
  { value: "gorusme", label: "Görüşme" },
  { value: "teklif", label: "Teklif" },
  { value: "kabul", label: "Kabul" },
  { value: "red", label: "Red" },
  { value: "ise-baslama", label: "İşe Başlama" },
] as const;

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
          updateApplicationStatus(
            applicationId,
            e.target.value as (typeof STATUSES)[number]["value"],
          ),
        )
      }
      className="rounded border p-1 text-xs"
    >
      {STATUSES.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );
}
