import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PLAN_LIMITS } from "@/lib/constants";
import {
  evaluateScholarshipsForProfile,
  parseEligibleDegrees,
} from "@/lib/matching";
import { prisma } from "@/lib/prisma";
import { getVisibleScholarshipsWhere } from "@/lib/tenant";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const city = (searchParams.get("city") || "").trim().toLowerCase();
  const degree = (searchParams.get("degree") || "").trim().toLowerCase();
  const field = (searchParams.get("field") || "").trim().toLowerCase();
  const minAmountRaw = searchParams.get("minAmount");
  const deadlineBeforeRaw = searchParams.get("deadlineBefore");
  const eligibleOnly = searchParams.get("eligibleOnly") === "true";

  const minAmount = minAmountRaw ? Number(minAmountRaw) : null;
  const deadlineBefore = deadlineBeforeRaw ? new Date(deadlineBeforeRaw) : null;

  const [scholarships, savedRows] = await Promise.all([
    prisma.scholarship.findMany({
      where: getVisibleScholarshipsWhere(user),
      orderBy: { deadline: "asc" },
    }),
    prisma.userScholarship.findMany({
      where: { userId: user.id, organizationId: user.organizationId },
      select: { id: true, scholarshipId: true, status: true },
    }),
  ]);

  const savedByScholarshipId = new Map(
    savedRows.map((row) => [row.scholarshipId, row])
  );

  const filtered = scholarships.filter((s) => {
    if (q) {
      const hay =
        `${s.title} ${s.provider} ${s.description} ${s.eligibleFields}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (city && city !== "all") {
      if (s.city.toLowerCase() !== city) return false;
    }
    if (degree && degree !== "all") {
      const degrees = parseEligibleDegrees(s.eligibleDegrees).map((d) =>
        d.toLowerCase()
      );
      if (!degrees.includes(degree) && !degrees.includes("all")) return false;
    }
    if (field && field !== "all") {
      const fieldsText = s.eligibleFields.toLowerCase();
      if (!fieldsText.includes("all") && !fieldsText.includes(field)) {
        return false;
      }
    }
    if (minAmount !== null && !Number.isNaN(minAmount) && s.amount < minAmount) {
      return false;
    }
    if (
      deadlineBefore &&
      !Number.isNaN(deadlineBefore.getTime()) &&
      s.deadline > deadlineBefore
    ) {
      return false;
    }
    return true;
  });

  if (!user.profile) {
    return NextResponse.json({
      hasProfile: false,
      plan: user.plan,
      items: [],
      totalCount: 0,
      eligibleCount: 0,
      truncatedForFreePlan: false,
      maxFreeMatches: PLAN_LIMITS.FREE.maxVisibleMatches,
    });
  }

  const evaluated = evaluateScholarshipsForProfile(user.profile, filtered);
  const eligibleCount = evaluated.filter((item) => item.match.eligible).length;
  const afterEligibilityFilter = eligibleOnly
    ? evaluated.filter((item) => item.match.eligible)
    : evaluated;

  const isFree = user.plan !== "PRO" && user.role !== "ADMIN";
  const maxFreeMatches = PLAN_LIMITS.FREE.maxVisibleMatches;
  const truncatedForFreePlan =
    isFree && afterEligibilityFilter.length > maxFreeMatches;

  const visibleItems = (
    isFree
      ? afterEligibilityFilter.slice(0, maxFreeMatches)
      : afterEligibilityFilter
  ).map((item) => {
    const saved = savedByScholarshipId.get(item.id);
    return {
      ...item,
      savedId: saved?.id ?? null,
      savedStatus: saved?.status ?? null,
    };
  });

  return NextResponse.json({
    hasProfile: true,
    plan: user.plan,
    items: visibleItems,
    totalCount: afterEligibilityFilter.length,
    eligibleCount,
    truncatedForFreePlan,
    maxFreeMatches,
  });
}
