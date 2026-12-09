import { describe, expect, it } from "vitest";
import { computeScholarshipContentHash } from "../ingestion";
import {
  signLocalBillingWebhook,
  verifyLocalBillingWebhookSignature,
} from "../stripe";
import { canManageScholarship, getVisibleScholarshipsWhere } from "../tenant";

describe("Multi-Tenant Isolation, Ingestion Deduplication & Billing Webhooks", () => {
  it("scopes student scholarship queries to active, non-deleted, PUBLIC or own-org records", () => {
    const filter = getVisibleScholarshipsWhere({
      id: "u1",
      role: "STUDENT",
      organizationId: "org-student",
    });

    expect(filter.deletedAt).toBeNull();
    expect(filter.status).toBe("ACTIVE");
    expect(filter.OR).toEqual([
      { visibility: "PUBLIC" },
      { organizationId: "org-student" },
    ]);
  });

  it("prevents cross-tenant scholarship mutations by Sponsor users", () => {
    const sponsor = { id: "sp1", role: "SPONSOR", organizationId: "org-a" };
    expect(canManageScholarship(sponsor, "org-a")).toBe(true);
    expect(canManageScholarship(sponsor, "org-b")).toBe(false);
    expect(canManageScholarship(sponsor, null)).toBe(false);

    const admin = { id: "ad1", role: "ADMIN", organizationId: "org-a" };
    expect(canManageScholarship(admin, "org-b")).toBe(true);
  });

  it("computes deterministic content hashes for partner feed deduplication", () => {
    const base = {
      title: "STEM Grant",
      provider: "Horizon",
      description: "Supporting CS students",
      amount: 5000,
      deadline: "2027-03-01T23:59:59.000Z",
      minGpa: 3.2,
      eligibleDegrees: "Bachelors",
      eligibleFields: "Computer Science",
      city: "Nationwide",
      maxIncome: 100000,
      applicationUrl: "https://example.org/apply",
    };

    const hashA = computeScholarshipContentHash(base);
    const hashB = computeScholarshipContentHash({
      ...base,
      title: "  STEM Grant  ",
    });
    const hashC = computeScholarshipContentHash({ ...base, amount: 6000 });

    expect(hashA).toBe(hashB);
    expect(hashA).not.toBe(hashC);
  });

  it("verifies HMAC-SHA256 webhook signatures and rejects tampered payloads", () => {
    const payload = JSON.stringify({
      eventId: "evt_123",
      userId: "u1",
      plan: "PRO",
    });
    const sig = signLocalBillingWebhook(payload);

    expect(verifyLocalBillingWebhookSignature(payload, sig)).toBe(true);
    expect(
      verifyLocalBillingWebhookSignature(
        payload.replace("PRO", "FREE"),
        sig
      )
    ).toBe(false);
    expect(verifyLocalBillingWebhookSignature(payload, "bad-sig")).toBe(false);
  });
});
