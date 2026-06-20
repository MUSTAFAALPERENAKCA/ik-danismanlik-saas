import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { matchPositionCandidates } from "@/lib/matchService";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ positionId: string }> },
) {
  await requireAuth();
  const { positionId } = await params;
  const { topN = 10 }: { topN?: number } = await req.json().catch(() => ({}));

  try {
    const shortlist = await matchPositionCandidates(positionId, topN);
    return NextResponse.json({ shortlist });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 404 });
  }
}
