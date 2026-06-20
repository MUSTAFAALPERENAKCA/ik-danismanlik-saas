"use client";

import { useState, useTransition } from "react";
import { runMatch } from "../../actions";

export default function MatchPanel({ positionId }: { positionId: string }) {
  const [topN, setTopN] = useState(10);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3 rounded border border-black/10 p-4">
      <label className="text-sm">Kaç aday gösterilsin?</label>
      <select
        value={topN}
        onChange={(e) => setTopN(Number(e.target.value))}
        className="rounded border p-2 text-sm"
      >
        <option value={10}>Top 10</option>
        <option value={20}>Top 20</option>
        <option value={30}>Top 30</option>
      </select>
      <button
        disabled={isPending}
        onClick={() => startTransition(() => runMatch(positionId, topN))}
        className="rounded bg-black px-4 py-2 text-sm text-white disabled:opacity-50"
      >
        {isPending ? "Eşleştiriliyor..." : "AI ile Eşleştir"}
      </button>
    </div>
  );
}
