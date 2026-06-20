import Link from "next/link";
import { db } from "@/db";
import { candidates } from "@/db/schema";
import { requireAuth } from "@/lib/auth";

export default async function AdayHavuzuPage() {
  await requireAuth();
  const list = await db.select().from(candidates);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Aday Havuzu</h1>
        <Link href="/panel/aday/yeni" className="rounded bg-black px-4 py-2 text-sm text-white">
          + Aday Ekle
        </Link>
      </div>
      <div className="divide-y rounded border border-black/10">
        {list.map((c) => (
          <Link
            key={c.id}
            href={`/panel/aday/${c.id}`}
            className="flex items-center justify-between p-4 hover:bg-black/5"
          >
            <div>
              <div className="font-medium">
                {c.firstName} {c.lastName}
              </div>
              <div className="text-sm text-black/60">
                {c.currentTitle} {c.currentCompany ? `· ${c.currentCompany}` : ""}
              </div>
            </div>
            <span className="rounded-full bg-black/5 px-3 py-1 text-xs">
              {c.source === "self-apply" ? "Kendi Başvurusu" : "Manuel"}
            </span>
          </Link>
        ))}
        {list.length === 0 && (
          <div className="p-4 text-sm text-black/50">Havuzda henüz aday yok.</div>
        )}
      </div>
    </div>
  );
}
