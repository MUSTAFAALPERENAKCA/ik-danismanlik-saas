import { NextRequest, NextResponse } from "next/server";
import { requireOrgId } from "@/lib/org";
import { matchPositionCandidates } from "@/lib/matchService";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ positionId: string }> },
) {
  const organizationId = await requireOrgId();
  const { positionId } = await params;
  const { topN = 10 }: { topN?: number } = await req.json().catch(() => ({}));

  try {
    const shortlist = await matchPositionCandidates(organizationId, positionId, topN);
    return NextResponse.json({ shortlist });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 404 });
  }
}
