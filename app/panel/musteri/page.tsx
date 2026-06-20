import { eq } from "drizzle-orm";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { requireOrgId } from "@/lib/org";
import { createClient } from "../actions";

export default async function MusterilerPage() {
  const organizationId = await requireOrgId();
  const list = await db.select().from(clients).where(eq(clients.organizationId, organizationId));

  return (
    <div className="grid grid-cols-2 gap-8">
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Müşteriler</h1>
        <div className="divide-y rounded border border-black/10">
          {list.map((c) => (
            <div key={c.id} className="p-4">
              <div className="font-medium">{c.name}</div>
              <div className="text-sm text-black/60">
                {c.industry} {c.size ? `· ${c.size}` : ""}
              </div>
              <div className="text-sm text-black/60">
                {c.contactName} {c.contactEmail ? `· ${c.contactEmail}` : ""}
              </div>
            </div>
          ))}
          {list.length === 0 && (
            <div className="p-4 text-sm text-black/50">Henüz müşteri yok.</div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-medium">Yeni Müşteri</h2>
        <form action={createClient} className="space-y-3">
          <Field label="Firma Adı" name="name" required />
          <Field label="Sektör" name="industry" />
          <Field label="Büyüklük" name="size" placeholder="örn. 50-100 kişi" />
          <Field label="İletişim Kişisi" name="contactName" />
          <Field label="Email" name="contactEmail" type="email" />
          <Field label="Telefon" name="contactPhone" />
          <button type="submit" className="rounded bg-black px-4 py-2 text-sm text-white">
            Ekle
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm">{label}</label>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="w-full rounded border p-2"
      />
    </div>
  );
}
