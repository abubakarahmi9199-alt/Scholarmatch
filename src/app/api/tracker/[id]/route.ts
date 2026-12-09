import { NextResponse } from "next/server";
import { trackEvent } from "@/lib/analytics";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateTrackerSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const body = await request.json();
    const parsed = updateTrackerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const existing = await prisma.userScholarship.findFirst({
      where: {
        id,
        userId: user.id,
        organizationId: user.organizationId,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Tracked scholarship not found" },
        { status: 404 }
      );
    }

    const updated = await prisma.userScholarship.update({
      where: { id: existing.id },
      data: {
        ...(parsed.data.status !== undefined
          ? { status: parsed.data.status }
          : {}),
        ...(parsed.data.notes !== undefined
          ? { notes: parsed.data.notes || null }
          : {}),
      },
      include: { scholarship: true },
    });

    if (parsed.data.status && parsed.data.status !== existing.status) {
      await trackEvent({
        userId: user.id,
        organizationId: user.organizationId,
        eventName: "application_status_changed",
        properties: {
          scholarshipId: existing.scholarshipId,
          fromStatus: existing.status,
          toStatus: parsed.data.status,
        },
      });
    }

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("[Tracker Update Error]", error);
    return NextResponse.json(
      { error: "Failed to update tracked scholarship" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.userScholarship.findFirst({
    where: {
      id,
      userId: user.id,
      organizationId: user.organizationId,
    },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Tracked scholarship not found" },
      { status: 404 }
    );
  }

  await prisma.userScholarship.delete({
    where: { id: existing.id },
  });

  return NextResponse.json({ ok: true });
}
