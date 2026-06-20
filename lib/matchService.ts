import { eq } from "drizzle-orm";
import { db } from "@/db";
import { applications, candidates, positions } from "@/db/schema";
import { scoreCandidateForPosition } from "./match";

export async function matchPositionCandidates(positionId: string, topN: number) {
  const [position] = await db
    .select()
    .from(positions)
    .where(eq(positions.id, positionId))
    .limit(1);

  if (!position) throw new Error("Pozisyon bulunamadı");

  const pool = await db.select().from(candidates);

  const scored = await Promise.all(
    pool
      .filter((c) => c.cvText)
      .map(async (candidate) => {
        const result = await scoreCandidateForPosition(
          {
            title: position.title,
            requirements: position.requirements ?? [],
            niceToHave: position.niceToHave ?? [],
            seniority: position.seniority,
          },
          candidate.cvText!,
        );
        return { candidate, result };
      }),
  );

  const top = scored.sort((a, b) => b.result.score - a.result.score).slice(0, topN);

  const inserted = await Promise.all(
    top.map(({ candidate, result }) =>
      db
        .insert(applications)
        .values({
          positionId,
          candidateId: candidate.id,
          aiScore: result.score,
          aiReasoning: result.reasoning,
          status: "shortlist",
        })
        .returning(),
    ),
  );

  return inserted.flat();
}
