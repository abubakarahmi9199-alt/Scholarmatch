import crypto from "node:crypto";
import { trackEvent } from "./analytics";
import { prisma } from "./prisma";
import { ingestedScholarshipItemSchema } from "./validation";

export interface RawIngestedScholarship {
  externalId: string;
  title: string;
  provider: string;
  description: string;
  amount: number;
  deadline: string;
  minGpa: number;
  eligibleDegrees: string;
  eligibleFields?: string;
  city: string;
  maxIncome?: number | null;
  applicationUrl: string;
  visibility?: "PUBLIC" | "TENANT";
  isSample?: boolean;
}

function futureUtcDate(daysAhead: number): string {
  const date = new Date();
  date.setUTCHours(23, 59, 59, 0);
  date.setUTCDate(date.getUTCDate() + daysAhead);
  return date.toISOString();
}

export function getDefaultPartnerFeed(sourceName: string): RawIngestedScholarship[] {
  if (sourceName === "civic-regional-feed") {
    return [
      {
        externalId: "civic-001",
        title: "[PARTNER SYNC] Midwest Civic Tech Scholarship",
        provider: "Great Lakes Civic Alliance",
        description:
          "Synchronized partner grant supporting students building public-interest software and civic data tools.",
        amount: 4500,
        deadline: futureUtcDate(19),
        minGpa: 3.1,
        eligibleDegrees: "Bachelors,Masters",
        eligibleFields: "Computer Science,STEM,Public Policy",
        city: "Chicago",
        maxIncome: 95000,
        applicationUrl: "https://example.org/partner/midwest-civic-tech",
        visibility: "PUBLIC",
        isSample: true,
      },
      {
        externalId: "civic-002",
        title: "[PARTNER SYNC] Austin Sustainable Infrastructure Award",
        provider: "Central Texas Mobility Council",
        description:
          "Synchronized partner award for Austin engineering and urban planning students focused on transit resilience.",
        amount: 3800,
        deadline: futureUtcDate(11),
        minGpa: 3.0,
        eligibleDegrees: "Associate,Bachelors,Masters",
        eligibleFields: "Engineering,Urban Planning,Environmental Science",
        city: "Austin",
        maxIncome: 100000,
        applicationUrl: "https://example.org/partner/austin-infrastructure",
        visibility: "PUBLIC",
        isSample: true,
      },
    ];
  }

  return [
    {
      externalId: "partner-stem-2026",
      title: "[PARTNER SYNC] Cloud Native & AI Scholars Award",
      provider: "OpenInfra Foundation",
      description:
        "Partner-synced scholarship for undergraduate and graduate students contributing to cloud infrastructure and AI tooling.",
      amount: 6000,
      deadline: futureUtcDate(17),
      minGpa: 3.25,
      eligibleDegrees: "Bachelors,Masters",
      eligibleFields: "Computer Science,Engineering,STEM",
      city: "Nationwide",
      maxIncome: 120000,
      applicationUrl: "https://example.org/partner/cloud-native-ai",
      visibility: "PUBLIC",
      isSample: true,
    },
    {
      externalId: "partner-health-2026",
      title: "[PARTNER SYNC] Community Health Equity Fellowship",
      provider: "National Care Coalition",
      description:
        "Partner-synced fellowship for nursing, public health, and biomedical students committed to community clinics.",
      amount: 5500,
      deadline: futureUtcDate(24),
      minGpa: 3.15,
      eligibleDegrees: "Associate,Bachelors,Masters",
      eligibleFields: "Biomedical & Health,Nursing,Public Health",
      city: "Nationwide",
      maxIncome: 85000,
      applicationUrl: "https://example.org/partner/health-equity",
      visibility: "PUBLIC",
      isSample: true,
    },
    {
      externalId: "partner-fin-2026",
      title: "[PARTNER SYNC] FinTech Inclusion Merit Grant",
      provider: "Meridian Access Lab",
      description:
        "Partner-synced grant supporting underrepresented students in quantitative finance, economics, and applied math.",
      amount: 4200,
      deadline: futureUtcDate(29),
      minGpa: 3.3,
      eligibleDegrees: "Bachelors",
      eligibleFields: "Business & Finance,Mathematics,STEM",
      city: "Nationwide",
      maxIncome: 100000,
      applicationUrl: "https://example.org/partner/fintech-inclusion",
      visibility: "PUBLIC",
      isSample: true,
    },
  ];
}

export function computeScholarshipContentHash(item: {
  title: string;
  provider: string;
  description: string;
  amount: number;
  deadline: string;
  minGpa: number;
  eligibleDegrees: string;
  eligibleFields: string;
  city: string;
  maxIncome: number | null;
  applicationUrl: string;
}): string {
  const normalized = JSON.stringify({
    title: item.title.trim(),
    provider: item.provider.trim(),
    description: item.description.trim(),
    amount: item.amount,
    deadline: new Date(item.deadline).toISOString().slice(0, 10),
    minGpa: Number(item.minGpa.toFixed(2)),
    eligibleDegrees: item.eligibleDegrees.trim(),
    eligibleFields: item.eligibleFields.trim(),
    city: item.city.trim(),
    maxIncome: item.maxIncome ?? null,
    applicationUrl: item.applicationUrl.trim(),
  });
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

export interface IngestionSummary {
  runId: string;
  sourceName: string;
  fetchedCount: number;
  createdCount: number;
  updatedCount: number;
  skippedDuplicateCount: number;
}

export async function runCatalogIngestion(params: {
  organizationId: string;
  userId?: string;
  sourceName?: string;
  items?: RawIngestedScholarship[];
}): Promise<IngestionSummary> {
  const sourceName = params.sourceName?.trim() || "partner-grants-feed";
  const rawItems = params.items ?? getDefaultPartnerFeed(sourceName);

  const run = await prisma.ingestionRun.create({
    data: {
      organizationId: params.organizationId,
      sourceName,
      status: "RUNNING",
      fetchedCount: rawItems.length,
    },
  });

  let createdCount = 0;
  let updatedCount = 0;
  let skippedDuplicateCount = 0;

  try {
    for (const raw of rawItems) {
      const parsed = ingestedScholarshipItemSchema.safeParse(raw);
      if (!parsed.success) {
        skippedDuplicateCount += 1;
        continue;
      }

      const item = parsed.data;
      const deadlineDate = new Date(item.deadline);
      if (Number.isNaN(deadlineDate.getTime())) {
        skippedDuplicateCount += 1;
        continue;
      }

      const contentHash = computeScholarshipContentHash({
        title: item.title,
        provider: item.provider,
        description: item.description,
        amount: item.amount,
        deadline: deadlineDate.toISOString(),
        minGpa: item.minGpa,
        eligibleDegrees: item.eligibleDegrees,
        eligibleFields: item.eligibleFields,
        city: item.city,
        maxIncome: item.maxIncome ?? null,
        applicationUrl: item.applicationUrl,
      });

      const existing = await prisma.scholarship.findUnique({
        where: {
          externalSource_externalId: {
            externalSource: sourceName,
            externalId: item.externalId,
          },
        },
      });

      if (!existing) {
        await prisma.scholarship.create({
          data: {
            organizationId: params.organizationId,
            visibility: item.visibility ?? "PUBLIC",
            title: item.title,
            provider: item.provider,
            description: item.description,
            amount: item.amount,
            deadline: deadlineDate,
            minGpa: item.minGpa,
            eligibleDegrees: item.eligibleDegrees,
            eligibleFields: item.eligibleFields,
            city: item.city,
            maxIncome: item.maxIncome ?? null,
            applicationUrl: item.applicationUrl,
            isSample: item.isSample ?? true,
            status: "ACTIVE",
            deletedAt: null,
            externalSource: sourceName,
            externalId: item.externalId,
            contentHash,
          },
        });
        createdCount += 1;
      } else if (existing.contentHash === contentHash && !existing.deletedAt) {
        skippedDuplicateCount += 1;
      } else {
        await prisma.scholarship.update({
          where: { id: existing.id },
          data: {
            title: item.title,
            provider: item.provider,
            description: item.description,
            amount: item.amount,
            deadline: deadlineDate,
            minGpa: item.minGpa,
            eligibleDegrees: item.eligibleDegrees,
            eligibleFields: item.eligibleFields,
            city: item.city,
            maxIncome: item.maxIncome ?? null,
            applicationUrl: item.applicationUrl,
            contentHash,
            status: "ACTIVE",
            deletedAt: null,
          },
        });
        updatedCount += 1;
      }
    }

    await prisma.ingestionRun.update({
      where: { id: run.id },
      data: {
        status: "COMPLETED",
        createdCount,
        updatedCount,
        skippedDuplicateCount,
        finishedAt: new Date(),
      },
    });

    await trackEvent({
      userId: params.userId,
      organizationId: params.organizationId,
      eventName: "catalog_synced",
      properties: {
        sourceName,
        fetchedCount: rawItems.length,
        createdCount,
        updatedCount,
        skippedDuplicateCount,
      },
    });

    return {
      runId: run.id,
      sourceName,
      fetchedCount: rawItems.length,
      createdCount,
      updatedCount,
      skippedDuplicateCount,
    };
  } catch (error) {
    await prisma.ingestionRun.update({
      where: { id: run.id },
      data: {
        status: "FAILED",
        errorMessage:
          error instanceof Error ? error.message : "Unknown ingestion error",
        finishedAt: new Date(),
      },
    });
    throw error;
  }
}
