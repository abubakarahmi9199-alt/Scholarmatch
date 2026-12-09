import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkQuota, quotaExceededResponse } from "@/lib/quota";
import { getManageableScholarshipsWhere } from "@/lib/tenant";
import { scholarshipAdminSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN" && user.role !== "SPONSOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const scholarships = await prisma.scholarship.findMany({
    where: getManageableScholarshipsWhere(user, true),
    include: {
      organization: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ scholarships });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN" && user.role !== "SPONSOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    if (user.role === "SPONSOR") {
      const quota = await checkQuota(user, "tenant_scholarships");
      if (!quota.allowed) {
        return quotaExceededResponse(quota);
      }
    }

    const body = await request.json();
    const parsed = scholarshipAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Invalid scholarship fields",
          issues: parsed.error.issues,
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

    if (parsed.data.eligibilityRules) {
      try {
        JSON.parse(parsed.data.eligibilityRules);
      } catch {
        return NextResponse.json(
          { error: "Eligibility rules must be valid JSON" },
          { status: 400 }
        );
      }
    }

    const scholarship = await prisma.scholarship.create({
      data: {
        organizationId: user.organizationId,
        visibility: parsed.data.visibility ?? "PUBLIC",
        title: parsed.data.title,
        provider: parsed.data.provider,
        description: parsed.data.description,
        amount: parsed.data.amount,
        deadline: deadlineDate,
        minGpa: parsed.data.minGpa,
        eligibleDegrees: parsed.data.eligibleDegrees,
        eligibleFields: parsed.data.eligibleFields ?? "All",
        city: parsed.data.city,
        maxIncome: parsed.data.maxIncome,
        eligibilityRules: parsed.data.eligibilityRules ?? null,
        applicationUrl: parsed.data.applicationUrl,
        isSample: parsed.data.isSample ?? false,
        status: "ACTIVE",
      },
      include: {
        organization: { select: { id: true, name: true, slug: true } },
      },
    });

    await trackEvent({
      userId: user.id,
      organizationId: user.organizationId,
      eventName: "scholarship_created",
      properties: { scholarshipId: scholarship.id, title: scholarship.title },
    });

    return NextResponse.json({ scholarship }, { status: 201 });
  } catch (error) {
    console.error("[Admin Create Scholarship Error]", error);
    return NextResponse.json(
      { error: "Failed to create scholarship" },
      { status: 500 }
    );
  }
}
