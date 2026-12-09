import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN" && user.role !== "SPONSOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    where:
      user.role === "ADMIN"
        ? undefined
        : { organizationId: user.organizationId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      plan: true,
      emailVerified: true,
      createdAt: true,
      organization: {
        select: { id: true, name: true, slug: true, type: true },
      },
      profile: {
        select: {
          degree: true,
          gpa: true,
          city: true,
          incomeBracket: true,
        },
      },
      _count: {
        select: {
          savedScholarships: true,
          reminderLogs: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ users });
}
