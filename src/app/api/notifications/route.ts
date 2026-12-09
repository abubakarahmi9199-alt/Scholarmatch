import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const notifications = await prisma.notification.findMany({
    where: {
      userId: user.id,
      organizationId: user.organizationId,
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  return NextResponse.json({
    notifications: notifications.map((n) => ({
      ...n,
      createdAt: n.createdAt.toISOString(),
      readAt: n.readAt ? n.readAt.toISOString() : null,
    })),
    unreadCount,
  });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { id?: string; markAll?: boolean } = {};
  try {
    body = await request.json();
  } catch {
    body = { markAll: true };
  }

  const now = new Date();
  if (body.id) {
    await prisma.notification.updateMany({
      where: {
        id: body.id,
        userId: user.id,
        organizationId: user.organizationId,
        readAt: null,
      },
      data: { readAt: now },
    });
  } else {
    await prisma.notification.updateMany({
      where: {
        userId: user.id,
        organizationId: user.organizationId,
        readAt: null,
      },
      data: { readAt: now },
    });
  }

  return NextResponse.json({ ok: true });
}
