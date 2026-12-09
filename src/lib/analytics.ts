import { prisma } from "./prisma";

export type AnalyticsEventName =
  | "user_signed_up"
  | "email_verified"
  | "user_logged_in"
  | "profile_updated"
  | "scholarship_saved"
  | "application_status_changed"
  | "reminder_dispatched"
  | "checkout_started"
  | "plan_upgraded"
  | "catalog_synced"
  | "scholarship_created"
  | "scholarship_archived"
  | "scholarship_restored";

export async function trackEvent(params: {
  userId?: string | null;
  organizationId?: string | null;
  eventName: AnalyticsEventName;
  properties?: Record<string, unknown>;
}): Promise<void> {
  try {
    await prisma.analyticsEvent.create({
      data: {
        userId: params.userId ?? null,
        organizationId: params.organizationId ?? null,
        eventName: params.eventName,
        properties: params.properties ? JSON.stringify(params.properties) : null,
      },
    });
  } catch (error) {
    console.warn("[MeritPulse Analytics] Failed to record event:", error);
  }
}

export interface AnalyticsSummary {
  totalUsers: number;
  verifiedUsers: number;
  proUsers: number;
  conversionRatePct: number;
  activeScholarships: number;
  archivedScholarships: number;
  totalFundingPool: number;
  savedApplications: number;
  submittedApplications: number;
  remindersSent: number;
  eventBreakdown: Array<{ eventName: string; count: number }>;
  recentEvents: Array<{
    id: string;
    eventName: string;
    properties: string | null;
    createdAt: string;
    userEmail: string | null;
  }>;
}

export async function getAnalyticsSummary(
  organizationId?: string
): Promise<AnalyticsSummary> {
  const userWhere = organizationId ? { organizationId } : undefined;
  const scholarshipActiveWhere = organizationId
    ? { organizationId, deletedAt: null, status: "ACTIVE" }
    : { deletedAt: null, status: "ACTIVE" };
  const scholarshipArchivedWhere = organizationId
    ? { organizationId, OR: [{ deletedAt: { not: null } }, { status: "ARCHIVED" }] }
    : { OR: [{ deletedAt: { not: null } }, { status: "ARCHIVED" }] };
  const savedWhere = organizationId ? { organizationId } : undefined;
  const eventWhere = organizationId ? { organizationId } : undefined;

  const [
    totalUsers,
    verifiedUsers,
    proUsers,
    activeScholarshipsList,
    archivedScholarships,
    savedApplications,
    submittedApplications,
    remindersSent,
    groupedEvents,
    recentEvents,
  ] = await Promise.all([
    prisma.user.count({ where: userWhere }),
    prisma.user.count({ where: { ...userWhere, emailVerified: true } }),
    prisma.user.count({ where: { ...userWhere, plan: "PRO" } }),
    prisma.scholarship.findMany({
      where: scholarshipActiveWhere,
      select: { amount: true },
    }),
    prisma.scholarship.count({ where: scholarshipArchivedWhere }),
    prisma.userScholarship.count({ where: savedWhere }),
    prisma.userScholarship.count({
      where: {
        ...savedWhere,
        status: { in: ["APPLIED", "SUBMITTED", "SELECTED"] },
      },
    }),
    prisma.reminderLog.count({ where: savedWhere }),
    prisma.analyticsEvent.groupBy({
      by: ["eventName"],
      where: eventWhere,
      _count: { eventName: true },
      orderBy: { _count: { eventName: "desc" } },
    }),
    prisma.analyticsEvent.findMany({
      where: eventWhere,
      orderBy: { createdAt: "desc" },
      take: 15,
      include: {
        user: { select: { email: true } },
      },
    }),
  ]);

  const totalFundingPool = activeScholarshipsList.reduce(
    (sum, s) => sum + s.amount,
    0
  );

  const conversionRatePct =
    totalUsers > 0 ? Math.round((proUsers / totalUsers) * 100) : 0;

  return {
    totalUsers,
    verifiedUsers,
    proUsers,
    conversionRatePct,
    activeScholarships: activeScholarshipsList.length,
    archivedScholarships,
    totalFundingPool,
    savedApplications,
    submittedApplications,
    remindersSent,
    eventBreakdown: groupedEvents.map((g) => ({
      eventName: g.eventName,
      count: g._count.eventName,
    })),
    recentEvents: recentEvents.map((e) => ({
      id: e.id,
      eventName: e.eventName,
      properties: e.properties,
      createdAt: e.createdAt.toISOString(),
      userEmail: e.user?.email ?? null,
    })),
  };
}
