import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { positions } from "@/db/schema";
import { requireOrgId } from "@/lib/org";

export default async function PozisyonlarPage() {
  const organizationId = await requireOrgId();
  const list = await db
    .select()
    .from(positions)
    .where(eq(positions.organizationId, organizationId));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Pozisyonlar</h1>
        <Link href="/panel/pozisyon/yeni" className="rounded bg-black px-4 py-2 text-sm text-white">
          + Yeni Pozisyon
        </Link>
      </div>
      <div className="divide-y rounded border border-black/10">
        {list.map((p) => (
          <Link
            key={p.id}
            href={`/panel/pozisyon/${p.id}`}
            className="flex items-center justify-between p-4 hover:bg-black/5"
          >
            <div>
              <div className="font-medium">{p.title}</div>
              <div className="text-sm text-black/60">
                {p.seniority} · {p.location} · {p.remote}
              </div>
            </div>
            <span className="rounded-full bg-black/5 px-3 py-1 text-xs">{p.status}</span>
          </Link>
        ))}
        {list.length === 0 && (
          <div className="p-4 text-sm text-black/50">Henüz pozisyon yok.</div>
        )}
      </div>
    </div>
  );
}
