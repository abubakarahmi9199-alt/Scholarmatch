import { Queue } from "bullmq";
import IORedis from "ioredis";
import { runCatalogIngestion, type RawIngestedScholarship } from "./ingestion";
import { runDailyReminders } from "./reminders";

const globalForQueue = globalThis as unknown as {
  meritPulseRedis?: IORedis;
  meritPulseReminderQueue?: Queue;
  meritPulseIngestionQueue?: Queue;
};

export function isRedisQueueEnabled(): boolean {
  return Boolean(process.env.REDIS_URL?.trim());
}

function getRedisConnection(): IORedis | null {
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) {
    return null;
  }
  if (!globalForQueue.meritPulseRedis) {
    globalForQueue.meritPulseRedis = new IORedis(redisUrl, {
      maxRetriesPerRequest: null,
    });
  }
  return globalForQueue.meritPulseRedis;
}

export async function enqueueReminderJob(params: {
  userIdFilter?: string;
  delayMs?: number;
}) {
  const connection = getRedisConnection();
  if (connection) {
    if (!globalForQueue.meritPulseReminderQueue) {
      globalForQueue.meritPulseReminderQueue = new Queue(
        "meritpulse-reminders",
        { connection }
      );
    }
    const job = await globalForQueue.meritPulseReminderQueue.add(
      "dispatch-deadline-reminders",
      { userIdFilter: params.userIdFilter },
      {
        delay: params.delayMs ?? 0,
        removeOnComplete: 50,
        removeOnFail: 50,
      }
    );
    return {
      mode: "BULLMQ_REDIS" as const,
      jobId: job.id ?? "queued",
      summary: null,
    };
  }

  // Deterministic in-process fallback when REDIS_URL is not configured
  const summary = await runDailyReminders(new Date(), params.userIdFilter);
  return {
    mode: "IN_PROCESS_FALLBACK" as const,
    jobId: `inline-${Date.now()}`,
    summary,
  };
}

export async function enqueueIngestionJob(params: {
  organizationId: string;
  userId?: string;
  sourceName: string;
  items?: RawIngestedScholarship[];
}) {
  const connection = getRedisConnection();
  if (connection && !params.items) {
    if (!globalForQueue.meritPulseIngestionQueue) {
      globalForQueue.meritPulseIngestionQueue = new Queue(
        "meritpulse-ingestion",
        { connection }
      );
    }
    const job = await globalForQueue.meritPulseIngestionQueue.add(
      "sync-catalog-feed",
      {
        organizationId: params.organizationId,
        userId: params.userId,
        sourceName: params.sourceName,
      },
      { removeOnComplete: 50, removeOnFail: 50 }
    );
    return {
      mode: "BULLMQ_REDIS" as const,
      jobId: job.id ?? "queued",
      summary: null,
    };
  }

  const summary = await runCatalogIngestion(params);
  return {
    mode: "IN_PROCESS_FALLBACK" as const,
    jobId: `inline-${Date.now()}`,
    summary,
  };
}
