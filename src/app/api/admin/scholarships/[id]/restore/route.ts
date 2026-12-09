import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canManageScholarship } from "@/lib/tenant";

export async function POST(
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
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const restored = await prisma.scholarship.update({
    where: { id },
    data: {
      deletedAt: null,
      status: "ACTIVE",
    },
    include: {
      organization: { select: { id: true, name: true, slug: true } },
    },
  });

  await trackEvent({
    userId: user.id,
    organizationId: user.organizationId,
    eventName: "scholarship_restored",
    properties: { scholarshipId: id },
  });

  return NextResponse.json({ ok: true, scholarship: restored });
}
