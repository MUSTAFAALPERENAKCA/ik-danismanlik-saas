import { eq } from "drizzle-orm";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { requireOrgId } from "@/lib/org";
import { createPosition } from "../../actions";

export default async function YeniPozisyonPage() {
  const organizationId = await requireOrgId();
  const clientList = await db.select().from(clients).where(eq(clients.organizationId, organizationId));

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">Yeni Pozisyon</h1>
      <form action={createPosition} className="space-y-4">
        <Field label="Başlık" name="title" required />
        <div>
          <label className="mb-1 block text-sm">Müşteri</label>
          <select name="clientId" className="w-full rounded border p-2">
            <option value="">— Seç —</option>
            {clientList.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <Field label="Seniority" name="seniority" placeholder="Junior / Mid / Senior" />
        <Field label="Konum" name="location" />
        <div>
          <label className="mb-1 block text-sm">Çalışma Şekli</label>
          <select name="remote" className="w-full rounded border p-2">
            <option value="ofis">Ofis</option>
            <option value="hibrit">Hibrit</option>
            <option value="uzaktan">Uzaktan</option>
          </select>
        </div>
        <div className="flex gap-3">
          <Field label="Min Maaş" name="salaryMin" type="number" />
          <Field label="Max Maaş" name="salaryMax" type="number" />
          <Field label="Para Birimi" name="currency" placeholder="TL" />
        </div>
        <div>
          <label className="mb-1 block text-sm">Açıklama</label>
          <textarea name="description" className="w-full rounded border p-2" rows={3} />
        </div>
        <div>
          <label className="mb-1 block text-sm">Gereksinimler (her satır bir madde)</label>
          <textarea name="requirements" className="w-full rounded border p-2" rows={4} />
        </div>
        <div>
          <label className="mb-1 block text-sm">Ek Beklentiler (nice to have)</label>
          <textarea name="niceToHave" className="w-full rounded border p-2" rows={3} />
        </div>
        <Field label="Başarı Ücreti %" name="feePct" type="number" placeholder="15" />
        <button type="submit" className="rounded bg-black px-4 py-2 text-sm text-white">
          Oluştur
        </button>
      </form>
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
    <div className="flex-1">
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
