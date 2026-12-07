import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { scholarshipAdminSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const scholarships = await prisma.scholarship.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ scholarships });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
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

    const scholarship = await prisma.scholarship.create({
      data: {
        title: parsed.data.title,
        provider: parsed.data.provider,
        description: parsed.data.description,
        amount: parsed.data.amount,
        deadline: deadlineDate,
        minGpa: parsed.data.minGpa,
        eligibleDegrees: parsed.data.eligibleDegrees,
        city: parsed.data.city,
        maxIncome: parsed.data.maxIncome,
        applicationUrl: parsed.data.applicationUrl,
        isSample: parsed.data.isSample ?? false,
      },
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
