import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canManageScholarship } from "@/lib/tenant";
import { scholarshipAdminSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN" && user.role !== "SPONSOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;

  try {
    const existing = await prisma.scholarship.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Scholarship not found" },
        { status: 404 }
      );
    }

    if (!canManageScholarship(user, existing.organizationId)) {
      return NextResponse.json(
        { error: "Forbidden: cross-tenant modification denied" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = scholarshipAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Invalid scholarship fields",
        },
        { status: 400 }
      );
    }

    const deadlineDate = new Date(parsed.data.deadline);
    if (Number.isNaN(deadlineDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid deadline date" },
        { status: 400 }
      );
    }

    const scholarship = await prisma.scholarship.update({
      where: { id },
      data: {
        title: parsed.data.title,
        provider: parsed.data.provider,
        description: parsed.data.description,
        amount: parsed.data.amount,
        deadline: deadlineDate,
        minGpa: parsed.data.minGpa,
        eligibleDegrees: parsed.data.eligibleDegrees,
        eligibleFields: parsed.data.eligibleFields ?? existing.eligibleFields,
        city: parsed.data.city,
        maxIncome: parsed.data.maxIncome,
        visibility: parsed.data.visibility ?? existing.visibility,
        eligibilityRules:
          parsed.data.eligibilityRules !== undefined
            ? parsed.data.eligibilityRules
            : existing.eligibilityRules,
        applicationUrl: parsed.data.applicationUrl,
        isSample: parsed.data.isSample ?? existing.isSample,
      },
      include: {
        organization: { select: { id: true, name: true, slug: true } },
      },
    });

    return NextResponse.json({ scholarship });
  } catch (error) {
    console.error("[Admin Update Scholarship Error]", error);
    return NextResponse.json(
      { error: "Failed to update scholarship" },
      { status: 500 }
    );
  }
}

/**
 * Soft-deletes (archives) a scholarship by setting deletedAt and status = "ARCHIVED".
 */
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN" && user.role !== "SPONSOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const existing = await prisma.scholarship.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { error: "Scholarship not found" },
      { status: 404 }
    );
  }

  if (!canManageScholarship(user, existing.organizationId)) {
    return NextResponse.json(
      { error: "Forbidden: cross-tenant deletion denied" },
      { status: 403 }
    );
  }

  const archived = await prisma.scholarship.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      status: "ARCHIVED",
    },
    include: {
      organization: { select: { id: true, name: true, slug: true } },
    },
  });

  await trackEvent({
    userId: user.id,
    organizationId: user.organizationId,
    eventName: "scholarship_archived",
    properties: { scholarshipId: id },
  });

  return NextResponse.json({ ok: true, scholarship: archived });
}
