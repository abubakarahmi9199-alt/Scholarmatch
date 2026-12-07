import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PLAN_LIMITS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { saveScholarshipSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [savedScholarships, reminderCount] = await Promise.all([
    prisma.savedScholarship.findMany({
      where: { userId: user.id },
      include: { scholarship: true },
      orderBy: { scholarship: { deadline: "asc" } },
    }),
    prisma.reminderLog.count({
      where: { userId: user.id },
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
    const scholarship = await prisma.scholarship.findUnique({
      where: { id: scholarshipId },
    });

    if (!scholarship) {
      return NextResponse.json(
        { error: "Scholarship not found" },
        { status: 404 }
      );
    }

    const existing = await prisma.savedScholarship.findUnique({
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

    if (user.plan !== "PRO") {
      const savedCount = await prisma.savedScholarship.count({
        where: { userId: user.id },
      });
      if (savedCount >= PLAN_LIMITS.FREE.maxSavedScholarships) {
        return NextResponse.json(
          {
            error: `Free plan allows up to ${PLAN_LIMITS.FREE.maxSavedScholarships} saved scholarships. Upgrade to Pro for unlimited tracking.`,
            code: "FREE_PLAN_LIMIT",
          },
          { status: 403 }
        );
      }
    }

    const item = await prisma.savedScholarship.create({
      data: {
        userId: user.id,
        scholarshipId,
        status,
        notes: notes || null,
      },
      include: { scholarship: true },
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
