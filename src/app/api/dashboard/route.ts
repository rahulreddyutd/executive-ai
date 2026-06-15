import { NextResponse } from "next/server";
import { getApprovalQueue, getDecisionHistory, getTimeline, getStoreStats } from "@/lib/store";

export async function GET() {
  return NextResponse.json({
    queue: getApprovalQueue(),
    decisions: getDecisionHistory(),
    timeline: getTimeline(),
    stats: getStoreStats(),
  });
}
