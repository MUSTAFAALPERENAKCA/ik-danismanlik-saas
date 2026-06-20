import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { candidates, applications, positions } from "@/db/schema";
import { requireOrgId } from "@/lib/org";

export default async function AdayDetayPage({ params }: { params: Promise<{ id: string }> }) {
  const organizationId = await requireOrgId();
  const { id } = await params;

  const [candidate] = await db
    .select()
    .from(candidates)
    .where(and(eq(candidates.id, id), eq(candidates.organizationId, organizationId)))
    .limit(1);

  if (!candidate) return <div>Aday bulunamadı.</div>;

  const apps = await db
    .select({ application: applications, position: positions })
    .from(applications)
    .innerJoin(positions, eq(applications.positionId, positions.id))
    .where(eq(applications.candidateId, id));

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          {candidate.firstName} {candidate.lastName}
        </h1>
        <p className="text-sm text-black/60">
          {candidate.currentTitle} {candidate.currentCompany ? `· ${candidate.currentCompany}` : ""}
        </p>
        <p className="text-sm text-black/60">
          {candidate.email} {candidate.phone ? `· ${candidate.phone}` : ""}
        </p>
      </div>

      <div>
        <h2 className="mb-2 font-medium">Başvurular</h2>
        <div className="divide-y rounded border border-black/10">
          {apps.map(({ application, position }) => (
            <div key={application.id} className="flex items-center justify-between p-3">
              <span>{position.title}</span>
              <span className="text-sm text-black/60">{application.status}</span>
            </div>
          ))}
          {apps.length === 0 && (
            <div className="p-3 text-sm text-black/50">Henüz bir pozisyona eşleştirilmedi.</div>
          )}
        </div>
      </div>

      {candidate.cvText && (
        <div>
          <h2 className="mb-2 font-medium">CV Metni</h2>
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded border border-black/10 p-3 text-xs text-black/70">
            {candidate.cvText}
          </pre>
        </div>
      )}
    </div>
  );
}
