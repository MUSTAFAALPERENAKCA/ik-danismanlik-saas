import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { positions, applications, candidates } from "@/db/schema";
import { requireOrgId } from "@/lib/org";
import MatchPanel from "./MatchPanel";
import StatusSelect from "./StatusSelect";

export default async function PozisyonDetayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const organizationId = await requireOrgId();
  const { id } = await params;

  const [position] = await db
    .select()
    .from(positions)
    .where(and(eq(positions.id, id), eq(positions.organizationId, organizationId)))
    .limit(1);

  if (!position) return <div>Pozisyon bulunamadı.</div>;

  const pipeline = await db
    .select({
      application: applications,
      candidate: candidates,
    })
    .from(applications)
    .innerJoin(candidates, eq(applications.candidateId, candidates.id))
    .where(eq(applications.positionId, id));

  const sorted = pipeline.sort((a, b) => (b.application.aiScore ?? 0) - (a.application.aiScore ?? 0));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{position.title}</h1>
        <p className="text-sm text-black/60">
          {position.seniority} · {position.location} · {position.remote}
        </p>
      </div>

      <MatchPanel positionId={id} />

      <div className="divide-y rounded border border-black/10">
        {sorted.map(({ application, candidate }) => (
          <div key={application.id} className="flex items-center justify-between gap-4 p-4">
            <div>
              <div className="font-medium">
                {candidate.firstName} {candidate.lastName}
              </div>
              <div className="text-sm text-black/60">{candidate.currentTitle}</div>
              {application.aiReasoning && (
                <p className="mt-1 text-xs text-black/50">{application.aiReasoning}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              {application.aiScore !== null && (
                <span className="rounded-full bg-black/5 px-3 py-1 text-xs font-medium">
                  Skor: {application.aiScore}
                </span>
              )}
              <StatusSelect applicationId={application.id} status={application.status ?? "aday"} />
            </div>
          </div>
        ))}
        {sorted.length === 0 && (
          <div className="p-4 text-sm text-black/50">
            Henüz eşleştirme yapılmadı. Yukarıdaki &quot;AI ile Eşleştir&quot; butonunu kullan.
          </div>
        )}
      </div>
    </div>
  );
}
