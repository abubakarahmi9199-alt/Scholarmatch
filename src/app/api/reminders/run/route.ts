import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { enqueueReminderJob } from "@/lib/queue";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await enqueueReminderJob({
      userIdFilter: user.role === "ADMIN" ? undefined : user.id,
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("[Manual Reminder Run Error]", error);
    return NextResponse.json(
      { error: "Failed to process reminders" },
      { status: 500 }
    );
  }
}
