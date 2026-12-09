import { NextResponse } from "next/server";
import { getAnalyticsSummary } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN" && user.role !== "SPONSOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const requestedOrgId = searchParams.get("organizationId")?.trim() || undefined;

  // Sponsors are strictly restricted to their own tenant analytics
  const scopedOrgId =
    user.role === "ADMIN" ? requestedOrgId : user.organizationId;

  const summary = await getAnalyticsSummary(scopedOrgId);
  return NextResponse.json({ summary });
}
