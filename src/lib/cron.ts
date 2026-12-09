import cron from "node-cron";
import { DEFAULT_STUDENT_ORG_SLUG } from "./constants";
import { runCatalogIngestion } from "./ingestion";
import { prisma } from "./prisma";
import { runDailyReminders } from "./reminders";

const globalForCron = globalThis as unknown as {
  meritPulseCronStarted?: boolean;
};

export function startReminderCron(): void {
  if (
    process.env.VERCEL === "1" ||
    process.env.DISABLE_LOCAL_CRON === "true"
  ) {
    return;
  }

  if (globalForCron.meritPulseCronStarted) {
    return;
  }

  const reminderSchedule = process.env.REMINDER_CRON_SCHEDULE || "0 8 * * *";
  if (cron.validate(reminderSchedule)) {
    cron.schedule(reminderSchedule, async () => {
      try {
        const result = await runDailyReminders();
        console.info(
          `[MeritPulse Cron] Reminder run complete: checked=${result.checkedCount}, sent=${result.sentCount}, skippedDuplicate=${result.skippedDuplicateCount}`
        );
      } catch (error) {
        console.error("[MeritPulse Cron] Reminder job failed:", error);
      }
    });
    console.info(
      `[MeritPulse Cron] Scheduled daily deadline reminders (${reminderSchedule})`
    );
  }

  const ingestionSchedule = process.env.INGESTION_CRON_SCHEDULE || "0 */6 * * *";
  if (cron.validate(ingestionSchedule)) {
    cron.schedule(ingestionSchedule, async () => {
      try {
        const defaultOrg = await prisma.organization.findUnique({
          where: { slug: DEFAULT_STUDENT_ORG_SLUG },
          select: { id: true },
        });
        if (!defaultOrg) return;
        const result = await runCatalogIngestion({
          organizationId: defaultOrg.id,
          sourceName: "partner-grants-feed",
        });
        console.info(
          `[MeritPulse Cron] Ingestion sync complete: created=${result.createdCount}, updated=${result.updatedCount}, skipped=${result.skippedDuplicateCount}`
        );
      } catch (error) {
        console.error("[MeritPulse Cron] Ingestion job failed:", error);
      }
    });
  }

  globalForCron.meritPulseCronStarted = true;
}
