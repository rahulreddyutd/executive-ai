import { NextRequest, NextResponse } from "next/server";
import { getDecisionHistory, updateDecisionOutcome } from "@/lib/store";

export async function GET() {
  return NextResponse.json({ decisions: getDecisionHistory() });
}

export async function PATCH(req: NextRequest) {
  const { id, outcome, note } = await req.json();
  const success = updateDecisionOutcome(id, outcome, note ?? "");
  if (!success) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true, decisions: getDecisionHistory() });
}
