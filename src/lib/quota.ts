import { NextResponse } from "next/server";
import { PLAN_LIMITS } from "./constants";
import { prisma } from "./prisma";

export type QuotaResource =
  | "saved_scholarships"
  | "active_reminders"
  | "tenant_scholarships"
  | "ingestion_sync";

export interface QuotaCheckResult {
  allowed: boolean;
  limit: number | null;
  current: number;
  code?: "QUOTA_EXCEEDED";
  message?: string;
}

export async function checkQuota(
  user: { id: string; plan: string; role: string; organizationId: string },
  resource: QuotaResource
): Promise<QuotaCheckResult> {
  if (user.plan === "PRO" || user.role === "ADMIN") {
    return { allowed: true, limit: null, current: 0 };
  }

  if (resource === "saved_scholarships") {
    const current = await prisma.userScholarship.count({
      where: { userId: user.id },
    });
    const limit = PLAN_LIMITS.FREE.maxSavedScholarships;
    if (current >= limit) {
      return {
        allowed: false,
        limit,
        current,
        code: "QUOTA_EXCEEDED",
        message: `Free plan allows up to ${limit} saved scholarships. Upgrade to Pro for unlimited tracking.`,
      };
    }
    return { allowed: true, limit, current };
  }

  if (resource === "active_reminders") {
    const current = await prisma.reminderLog.count({
      where: { userId: user.id },
    });
    const limit = PLAN_LIMITS.FREE.maxActiveReminders;
    if (current >= limit) {
      return {
        allowed: false,
        limit,
        current,
        code: "QUOTA_EXCEEDED",
        message: `Free plan allows ${limit} automated reminder. Upgrade to Pro for unlimited 7, 3 & 1 day alerts.`,
      };
    }
    return { allowed: true, limit, current };
  }

  if (resource === "tenant_scholarships") {
    const current = await prisma.scholarship.count({
      where: { organizationId: user.organizationId, deletedAt: null },
    });
    const limit = PLAN_LIMITS.FREE.maxTenantScholarships;
    if (current >= limit) {
      return {
        allowed: false,
        limit,
        current,
        code: "QUOTA_EXCEEDED",
        message: `Free Sponsor tier allows up to ${limit} active listings. Upgrade to Pro for unlimited catalog publishing.`,
      };
    }
    return { allowed: true, limit, current };
  }

  if (resource === "ingestion_sync") {
    return {
      allowed: false,
      limit: 0,
      current: 0,
      code: "QUOTA_EXCEEDED",
      message:
        "Automated catalog ingestion requires the Pro plan or Admin role.",
    };
  }

  return { allowed: true, limit: null, current: 0 };
}

export function quotaExceededResponse(result: QuotaCheckResult) {
  return NextResponse.json(
    {
      error: result.message || "Plan quota exceeded",
      code: result.code || "QUOTA_EXCEEDED",
      limit: result.limit,
      current: result.current,
      upgradeUrl: "/pricing",
    },
    { status: 403 }
  );
}
