import { eq } from "drizzle-orm";
import { db } from "@/db";
import { invoices, positions } from "@/db/schema";
import { requireOrgId } from "@/lib/org";

const STATUS_LABELS: Record<string, string> = {
  kesildi: "Kesildi",
  odendi: "Ödendi",
  gecikti: "Gecikti",
  iade: "İade",
};

export default async function FaturalarPage() {
  const organizationId = await requireOrgId();
  const list = await db
    .select({ invoice: invoices, position: positions })
    .from(invoices)
    .innerJoin(positions, eq(invoices.positionId, positions.id))
    .where(eq(invoices.organizationId, organizationId));

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Başarı Ücreti Faturaları</h1>
      <div className="divide-y rounded border border-black/10">
        {list.map(({ invoice, position }) => (
          <div key={invoice.id} className="flex items-center justify-between p-4">
            <div>
              <div className="font-medium">{position.title}</div>
              <div className="text-sm text-black/60">
                {invoice.amount.toLocaleString("tr-TR")} {position.currency}
              </div>
            </div>
            <span className="rounded-full bg-black/5 px-3 py-1 text-xs">
              {STATUS_LABELS[invoice.status ?? "kesildi"]}
            </span>
          </div>
        ))}
        {list.length === 0 && (
          <div className="p-4 text-sm text-black/50">Henüz fatura kesilmedi.</div>
        )}
      </div>
    </div>
  );
}
