import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { runDailyReminders } from "@/lib/reminders";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Admins run reminders globally; regular users only trigger their own reminder check
    const summary = await runDailyReminders(
      new Date(),
      user.role === "ADMIN" ? undefined : user.id
    );
    return NextResponse.json({ summary });
  } catch (error) {
    console.error("[Manual Reminder Run Error]", error);
    return NextResponse.json(
      { error: "Failed to process reminders" },
      { status: 500 }
    );
  }
}
