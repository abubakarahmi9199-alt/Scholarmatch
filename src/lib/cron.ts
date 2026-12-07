import cron from "node-cron";
import { runDailyReminders } from "./reminders";

const globalForCron = globalThis as unknown as {
  scholarMatchReminderCronStarted?: boolean;
};

export function startReminderCron(): void {
  if (
    process.env.VERCEL === "1" ||
    process.env.DISABLE_LOCAL_CRON === "true"
  ) {
    return;
  }

  if (globalForCron.scholarMatchReminderCronStarted) {
    return;
  }

  const schedule = process.env.REMINDER_CRON_SCHEDULE || "0 8 * * *";
  if (!cron.validate(schedule)) {
    console.warn(`[ScholarMatch Cron] Invalid schedule "${schedule}", skipping.`);
    return;
  }

  cron.schedule(schedule, async () => {
    try {
      const result = await runDailyReminders();
      console.info(
        `[ScholarMatch Cron] Daily reminder run complete: checked=${result.checkedCount}, sent=${result.sentCount}, skippedDuplicate=${result.skippedDuplicateCount}, skippedPlanLimit=${result.skippedPlanLimitCount}`
      );
    } catch (error) {
      console.error("[ScholarMatch Cron] Reminder job failed:", error);
    }
  });

  globalForCron.scholarMatchReminderCronStarted = true;
  console.info(`[ScholarMatch Cron] Scheduled daily deadline reminders (${schedule})`);
}
