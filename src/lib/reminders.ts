import nodemailer from "nodemailer";
import { PLAN_LIMITS, REMINDER_WINDOWS } from "./constants";
import { prisma } from "./prisma";

export type ReminderWindow = (typeof REMINDER_WINDOWS)[number];

export interface ExistingReminderRef {
  userId: string;
  scholarshipId: string;
  daysBefore: number;
}

export interface ReminderRunSummary {
  checkedCount: number;
  sentCount: number;
  skippedDuplicateCount: number;
  skippedPlanLimitCount: number;
  skippedWindowCount: number;
  logs: Array<{
    userId: string;
    email: string;
    scholarshipTitle: string;
    daysBefore: number;
    channel: "EMAIL" | "CONSOLE";
    status: "SENT" | "SKIPPED_DUPLICATE" | "SKIPPED_PLAN_LIMIT";
  }>;
}

const MS_PER_DAY = 86_400_000;

export function getDaysUntilDeadline(
  deadline: Date | string,
  now: Date = new Date()
): number {
  const deadlineDate = new Date(deadline);
  const deadlineUtcMidnight = Date.UTC(
    deadlineDate.getUTCFullYear(),
    deadlineDate.getUTCMonth(),
    deadlineDate.getUTCDate()
  );
  const nowUtcMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  return Math.round((deadlineUtcMidnight - nowUtcMidnight) / MS_PER_DAY);
}

export function getReminderWindow(daysUntil: number): ReminderWindow | null {
  if (daysUntil === 7 || daysUntil === 3 || daysUntil === 1) {
    return daysUntil;
  }
  return null;
}

export function isReminderAlreadySent(
  existingLogs: ExistingReminderRef[],
  userId: string,
  scholarshipId: string,
  daysBefore: number
): boolean {
  return existingLogs.some(
    (log) =>
      log.userId === userId &&
      log.scholarshipId === scholarshipId &&
      log.daysBefore === daysBefore
  );
}

export function canSendReminderForPlan(
  plan: string,
  existingUserReminderCount: number
): boolean {
  if (plan === "PRO") {
    return true;
  }
  return existingUserReminderCount < PLAN_LIMITS.FREE.maxActiveReminders;
}

export function buildReminderEmailContent(params: {
  studentName: string;
  scholarshipTitle: string;
  provider: string;
  amount: number;
  deadline: Date;
  daysBefore: number;
  applicationUrl: string;
}) {
  const formattedDeadline = params.deadline.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
  const dayWord = params.daysBefore === 1 ? "day" : "days";
  const subject = `[ScholarMatch Reminder] ${params.scholarshipTitle} due in ${params.daysBefore} ${dayWord}`;
  const text = [
    `Hi ${params.studentName},`,
    "",
    `Your saved scholarship "${params.scholarshipTitle}" (${params.provider}) has a deadline in ${params.daysBefore} ${dayWord} on ${formattedDeadline}.`,
    `Award Amount: $${params.amount.toLocaleString()}`,
    `Apply / Details: ${params.applicationUrl}`,
    "",
    "Update your progress in your ScholarMatch Tracker.",
    "— ScholarMatch",
  ].join("\n");

  const html = `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; color: #111827;">
      <h2 style="color: #2563eb;">Deadline Reminder (${params.daysBefore} ${dayWord} left)</h2>
      <p>Hi ${params.studentName},</p>
      <p>Your saved scholarship <strong>${params.scholarshipTitle}</strong> from ${params.provider} is due on <strong>${formattedDeadline}</strong>.</p>
      <p><strong>Award Amount:</strong> $${params.amount.toLocaleString()}</p>
      <p><a href="${params.applicationUrl}" style="display: inline-block; padding: 10px 16px; background: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px;">View Application</a></p>
      <p style="font-size: 12px; color: #6b7280;">Sent by ScholarMatch Deadline Tracker</p>
    </div>
  `;

  return { subject, text, html };
}

async function deliverEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<"EMAIL" | "CONSOLE"> {
  const smtpHost = process.env.SMTP_HOST?.trim();
  if (!smtpHost) {
    console.info(
      `[ScholarMatch Reminder][CONSOLE EMAIL]\nTo: ${params.to}\nSubject: ${params.subject}\n${params.text}\n---`
    );
    return "CONSOLE";
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: Number(process.env.SMTP_PORT || "587"),
    secure: Number(process.env.SMTP_PORT || "587") === 465,
    auth: process.env.SMTP_USER
      ? {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS || "",
        }
      : undefined,
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || "ScholarMatch <no-reply@scholarmatch.local>",
    to: params.to,
    subject: params.subject,
    text: params.text,
    html: params.html,
  });

  return "EMAIL";
}

export async function runDailyReminders(
  now: Date = new Date(),
  userIdFilter?: string
): Promise<ReminderRunSummary> {
  const activeSaves = await prisma.savedScholarship.findMany({
    where: {
      ...(userIdFilter ? { userId: userIdFilter } : {}),
      status: {
        in: ["NOT_STARTED", "IN_PROGRESS"],
      },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          plan: true,
        },
      },
      scholarship: true,
    },
  });

  const existingLogs = await prisma.reminderLog.findMany({
    where: userIdFilter ? { userId: userIdFilter } : undefined,
    select: {
      userId: true,
      scholarshipId: true,
      daysBefore: true,
    },
  });

  const userReminderCounts = new Map<string, number>();
  for (const log of existingLogs) {
    userReminderCounts.set(
      log.userId,
      (userReminderCounts.get(log.userId) ?? 0) + 1
    );
  }

  const summary: ReminderRunSummary = {
    checkedCount: activeSaves.length,
    sentCount: 0,
    skippedDuplicateCount: 0,
    skippedPlanLimitCount: 0,
    skippedWindowCount: 0,
    logs: [],
  };

  for (const saved of activeSaves) {
    const daysUntil = getDaysUntilDeadline(saved.scholarship.deadline, now);
    const window = getReminderWindow(daysUntil);
    if (!window) {
      summary.skippedWindowCount += 1;
      continue;
    }

    if (
      isReminderAlreadySent(
        existingLogs,
        saved.userId,
        saved.scholarshipId,
        window
      )
    ) {
      summary.skippedDuplicateCount += 1;
      summary.logs.push({
        userId: saved.userId,
        email: saved.user.email,
        scholarshipTitle: saved.scholarship.title,
        daysBefore: window,
        channel: "CONSOLE",
        status: "SKIPPED_DUPLICATE",
      });
      continue;
    }

    const currentUserReminders = userReminderCounts.get(saved.userId) ?? 0;
    if (!canSendReminderForPlan(saved.user.plan, currentUserReminders)) {
      summary.skippedPlanLimitCount += 1;
      summary.logs.push({
        userId: saved.userId,
        email: saved.user.email,
        scholarshipTitle: saved.scholarship.title,
        daysBefore: window,
        channel: "CONSOLE",
        status: "SKIPPED_PLAN_LIMIT",
      });
      continue;
    }

    const emailContent = buildReminderEmailContent({
      studentName: saved.user.name,
      scholarshipTitle: saved.scholarship.title,
      provider: saved.scholarship.provider,
      amount: saved.scholarship.amount,
      deadline: saved.scholarship.deadline,
      daysBefore: window,
      applicationUrl: saved.scholarship.applicationUrl,
    });

    const channel = await deliverEmail({
      to: saved.user.email,
      ...emailContent,
    });

    try {
      await prisma.reminderLog.create({
        data: {
          userId: saved.userId,
          scholarshipId: saved.scholarshipId,
          daysBefore: window,
          channel,
        },
      });

      existingLogs.push({
        userId: saved.userId,
        scholarshipId: saved.scholarshipId,
        daysBefore: window,
      });
      userReminderCounts.set(saved.userId, currentUserReminders + 1);
      summary.sentCount += 1;
      summary.logs.push({
        userId: saved.userId,
        email: saved.user.email,
        scholarshipTitle: saved.scholarship.title,
        daysBefore: window,
        channel,
        status: "SENT",
      });
    } catch {
      // Unique constraint guard in case of concurrent cron invocation
      summary.skippedDuplicateCount += 1;
    }
  }

  return summary;
}
