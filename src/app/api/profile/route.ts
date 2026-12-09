import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import { getIncomeBracketMaxValue } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { profileSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
  });

  return NextResponse.json({ profile });
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid profile data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { degree, gpa, city, incomeBracket, fieldOfStudy } = parsed.data;
    const maxIncomeValue = getIncomeBracketMaxValue(incomeBracket);

    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        organizationId: user.organizationId,
        degree,
        gpa,
        city,
        incomeBracket,
        maxIncomeValue,
        fieldOfStudy: fieldOfStudy || null,
      },
      update: {
        degree,
        gpa,
        city,
        incomeBracket,
        maxIncomeValue,
        fieldOfStudy: fieldOfStudy || null,
      },
    });

    await trackEvent({
      userId: user.id,
      organizationId: user.organizationId,
      eventName: "profile_updated",
      properties: { degree, gpa, city, incomeBracket },
    });

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("[Profile Update Error]", error);
    return NextResponse.json(
      { error: "Failed to save profile" },
      { status: 500 }
    );
  }
}
