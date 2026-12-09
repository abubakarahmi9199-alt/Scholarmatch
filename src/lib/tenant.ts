import type { Prisma } from "@prisma/client";

export interface TenantUserContext {
  id: string;
  role: string;
  organizationId: string;
}

export function slugifyOrganization(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return base || "organization";
}

/**
 * Row-level multi-tenant filter for student/catalog reads.
 * Excludes soft-deleted and archived scholarships and enforces workspace isolation:
 * students see PUBLIC scholarships plus TENANT-exclusive scholarships belonging to their own organization.
 */
export function getVisibleScholarshipsWhere(
  user: TenantUserContext
): Prisma.ScholarshipWhereInput {
  if (user.role === "ADMIN") {
    return { deletedAt: null, status: "ACTIVE" };
  }

  return {
    deletedAt: null,
    status: "ACTIVE",
    OR: [
      { visibility: "PUBLIC" },
      { organizationId: user.organizationId },
    ],
  };
}

/**
 * Row-level multi-tenant filter for catalog management (Admin / Sponsor Console).
 * Sponsors are strictly scoped to their own organizationId; Admins can inspect all tenants.
 */
export function getManageableScholarshipsWhere(
  user: TenantUserContext,
  includeArchived = true
): Prisma.ScholarshipWhereInput {
  const base: Prisma.ScholarshipWhereInput = includeArchived
    ? {}
    : { deletedAt: null, status: "ACTIVE" };

  if (user.role === "ADMIN") {
    return base;
  }

  return {
    ...base,
    organizationId: user.organizationId,
  };
}

export function canManageScholarship(
  user: TenantUserContext,
  scholarshipOrganizationId: string | null
): boolean {
  if (user.role === "ADMIN") {
    return true;
  }
  if (user.role === "SPONSOR") {
    return (
      scholarshipOrganizationId !== null &&
      scholarshipOrganizationId === user.organizationId
    );
  }
  return false;
}
