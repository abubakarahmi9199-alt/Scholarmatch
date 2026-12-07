import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isStripeEnabled } from "@/lib/stripe";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Only allow local plan switching when Stripe is intentionally disabled for local dev
  if (isStripeEnabled()) {
    return NextResponse.json(
      { error: "Use Stripe Checkout when STRIPE_ENABLED is true" },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const targetPlan = body?.plan === "PRO" ? "PRO" : "FREE";

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { plan: targetPlan },
      select: { id: true, plan: true },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("[Demo Plan Switch Error]", error);
    return NextResponse.json(
      { error: "Failed to switch plan" },
      { status: 500 }
    );
  }
}
