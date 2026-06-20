import CvForm from "./CvForm";

const agencyName = process.env.AGENCY_NAME ?? "Aday Eşleştirme";

export default function BasvurPage() {
  return (
    <div className="mx-auto max-w-lg p-8">
      <h1 className="mb-2 text-2xl font-semibold">{agencyName} — Aday Başvurusu</h1>
      <CvForm />
    </div>
  );
}
