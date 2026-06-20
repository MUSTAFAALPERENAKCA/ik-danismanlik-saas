import { eq, and } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { positions, candidates, applications } from "@/db/schema";
import { requireOrgId } from "@/lib/org";

export default async function PanelPage() {
  const organizationId = await requireOrgId();

  const [openPositions, pool, pipeline] = await Promise.all([
    db
      .select()
      .from(positions)
      .where(and(eq(positions.organizationId, organizationId), eq(positions.status, "aktif"))),
    db.select().from(candidates).where(eq(candidates.organizationId, organizationId)),
    db.select().from(applications).where(eq(applications.organizationId, organizationId)),
  ]);

  const shortlisted = pipeline.filter((a) => a.status === "shortlist").length;
  const interviewing = pipeline.filter((a) => a.status === "gorusme").length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Genel Bakış</h1>
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Açık Pozisyon" value={openPositions.length} />
        <StatCard label="CV Havuzu" value={pool.length} />
        <StatCard label="Shortlist" value={shortlisted} />
        <StatCard label="Görüşmede" value={interviewing} />
      </div>
      <div className="flex gap-3">
        <Link href="/panel/pozisyon/yeni" className="rounded bg-black px-4 py-2 text-sm text-white">
          + Yeni Pozisyon
        </Link>
        <Link href="/panel/aday/yeni" className="rounded border px-4 py-2 text-sm">
          + Aday Ekle
        </Link>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded border border-black/10 p-4">
      <div className="text-sm text-black/60">{label}</div>
      <div className="text-3xl font-semibold">{value}</div>
    </div>
  );
}
