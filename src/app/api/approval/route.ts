import { NextRequest, NextResponse } from "next/server";
import { resolveApproval, getApprovalQueue } from "@/lib/store";

export async function POST(req: NextRequest) {
  const { id, decision, resolvedBy, note } = await req.json();
  if (!id || !decision) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  const success = resolveApproval(id, decision, resolvedBy ?? "Executive", note ?? "");
  if (!success) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true, queue: getApprovalQueue() });
}

export async function GET() {
  return NextResponse.json({ queue: getApprovalQueue() });
}
