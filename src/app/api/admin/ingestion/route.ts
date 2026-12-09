import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enqueueIngestionJob } from "@/lib/queue";
import { checkQuota, quotaExceededResponse } from "@/lib/quota";
import { ingestionRequestSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN" && user.role !== "SPONSOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const runs = await prisma.ingestionRun.findMany({
    where:
      user.role === "ADMIN"
        ? undefined
        : { organizationId: user.organizationId },
    include: {
      organization: { select: { name: true, slug: true } },
    },
    orderBy: { startedAt: "desc" },
    take: 20,
  });

  return NextResponse.json({
    runs: runs.map((r) => ({
      ...r,
      startedAt: r.startedAt.toISOString(),
      finishedAt: r.finishedAt ? r.finishedAt.toISOString() : null,
    })),
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN" && user.role !== "SPONSOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (user.role === "SPONSOR") {
    const quota = await checkQuota(user, "ingestion_sync");
    if (!quota.allowed) {
      return quotaExceededResponse(quota);
    }
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = ingestionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid ingestion request" },
      { status: 400 }
    );
  }

  try {
    const result = await enqueueIngestionJob({
      organizationId: user.organizationId,
      userId: user.id,
      sourceName: parsed.data.sourceName,
      items: parsed.data.items,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("[Ingestion Sync Error]", error);
    return NextResponse.json(
      { error: "Failed to run catalog ingestion" },
      { status: 500 }
    );
  }
}
