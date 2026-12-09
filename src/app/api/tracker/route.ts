import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import { PLAN_LIMITS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { checkQuota, quotaExceededResponse } from "@/lib/quota";
import { getVisibleScholarshipsWhere } from "@/lib/tenant";
import { saveScholarshipSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [savedScholarships, reminderCount] = await Promise.all([
    prisma.userScholarship.findMany({
      where: { userId: user.id, organizationId: user.organizationId },
      include: { scholarship: true },
      orderBy: { scholarship: { deadline: "asc" } },
    }),
    prisma.reminderLog.count({
      where: { userId: user.id, organizationId: user.organizationId },
    }),
  ]);

  return NextResponse.json({
    items: savedScholarships,
    plan: user.plan,
    reminderCount,
    maxReminders:
      user.plan === "PRO" ? null : PLAN_LIMITS.FREE.maxActiveReminders,
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = saveScholarshipSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request" },
        { status: 400 }
      );
    }

    const { scholarshipId, status, notes } = parsed.data;

    // Multi-tenant & soft-delete check
    const scholarship = await prisma.scholarship.findFirst({
      where: {
        id: scholarshipId,
        ...getVisibleScholarshipsWhere(user),
      },
    });

    if (!scholarship) {
      return NextResponse.json(
        { error: "Scholarship not found or outside workspace" },
        { status: 404 }
      );
    }

    const existing = await prisma.userScholarship.findUnique({
      where: {
        userId_scholarshipId: {
          userId: user.id,
          scholarshipId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { item: existing, alreadySaved: true },
        { status: 200 }
      );
    }

    const quota = await checkQuota(user, "saved_scholarships");
    if (!quota.allowed) {
      return quotaExceededResponse(quota);
    }

    const item = await prisma.userScholarship.create({
      data: {
        userId: user.id,
        organizationId: user.organizationId,
        scholarshipId,
        status,
        notes: notes || null,
      },
      include: { scholarship: true },
    });

    await trackEvent({
      userId: user.id,
      organizationId: user.organizationId,
      eventName: "scholarship_saved",
      properties: { scholarshipId, status },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("[Tracker Save Error]", error);
    return NextResponse.json(
      { error: "Failed to save scholarship" },
      { status: 500 }
    );
  }
}
