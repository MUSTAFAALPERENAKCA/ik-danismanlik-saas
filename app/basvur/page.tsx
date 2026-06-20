import { headers } from "next/headers";
import { getOrgBySubdomain } from "@/lib/org";
import CvForm from "./CvForm";

export default async function BasvurPage() {
  const headerList = await headers();
  const subdomain = headerList.get("x-tenant-subdomain") ?? "";
  const org = await getOrgBySubdomain(subdomain);

  return (
    <div className="mx-auto max-w-lg p-8">
      <h1 className="mb-2 text-2xl font-semibold">{org?.name ?? "İK Danışmanlık"} — Aday Başvurusu</h1>
      <CvForm />
    </div>
  );
}
