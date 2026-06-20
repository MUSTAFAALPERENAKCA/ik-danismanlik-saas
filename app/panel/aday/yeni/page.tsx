import { addCandidateManual } from "../../actions";

export default function YeniAdayPage() {
  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">Aday Ekle</h1>
      <p className="text-sm text-black/60">
        LinkedIn&apos;den bulduğun veya elinde olan adayı havuza ekle. CV yüklersen metni otomatik
        kaydedilir ve eşleştirmede kullanılır.
      </p>
      <form action={addCandidateManual} className="space-y-4">
        <div className="flex gap-3">
          <Field label="Ad" name="firstName" required />
          <Field label="Soyad" name="lastName" />
        </div>
        <div className="flex gap-3">
          <Field label="Email" name="email" type="email" />
          <Field label="Telefon" name="phone" />
        </div>
        <Field label="LinkedIn URL" name="linkedinUrl" />
        <div className="flex gap-3">
          <Field label="Mevcut Pozisyon" name="currentTitle" />
          <Field label="Mevcut Şirket" name="currentCompany" />
        </div>
        <Field label="Deneyim (yıl)" name="yearsExperience" type="number" />
        <div>
          <label className="mb-1 block text-sm">CV (PDF)</label>
          <input name="cv" type="file" accept="application/pdf" className="w-full" />
        </div>
        <button type="submit" className="rounded bg-black px-4 py-2 text-sm text-white">
          Kaydet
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
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="flex-1">
      <label className="mb-1 block text-sm">{label}</label>
      <input name={name} type={type} required={required} className="w-full rounded border p-2" />
    </div>
  );
}
