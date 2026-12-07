import { describe, expect, it } from "vitest";
import {
  buildReminderEmailContent,
  canSendReminderForPlan,
  getDaysUntilDeadline,
  getReminderWindow,
  isReminderAlreadySent,
} from "../reminders";

describe("Reminder Logic", () => {
  it("computes UTC calendar days until deadline accurately", () => {
    const now = new Date("2026-05-10T14:30:00.000Z");
    expect(getDaysUntilDeadline(new Date("2026-05-17T23:59:59.000Z"), now)).toBe(7);
    expect(getDaysUntilDeadline(new Date("2026-05-13T08:00:00.000Z"), now)).toBe(3);
    expect(getDaysUntilDeadline(new Date("2026-05-11T00:00:00.000Z"), now)).toBe(1);
    expect(getDaysUntilDeadline(new Date("2026-05-10T23:59:59.000Z"), now)).toBe(0);
  });

  it("matches only 7, 3, and 1 day reminder windows", () => {
    expect(getReminderWindow(7)).toBe(7);
    expect(getReminderWindow(3)).toBe(3);
    expect(getReminderWindow(1)).toBe(1);
    expect(getReminderWindow(6)).toBeNull();
    expect(getReminderWindow(2)).toBeNull();
    expect(getReminderWindow(0)).toBeNull();
    expect(getReminderWindow(-1)).toBeNull();
  });

  it("prevents duplicate reminders for the same user, scholarship, and window", () => {
    const existingLogs = [
      { userId: "u1", scholarshipId: "s1", daysBefore: 7 },
    ];

    expect(isReminderAlreadySent(existingLogs, "u1", "s1", 7)).toBe(true);
    expect(isReminderAlreadySent(existingLogs, "u1", "s1", 3)).toBe(false);
    expect(isReminderAlreadySent(existingLogs, "u2", "s1", 7)).toBe(false);
  });

  it("enforces Free plan limit of 1 reminder while allowing unlimited on Pro", () => {
    expect(canSendReminderForPlan("FREE", 0)).toBe(true);
    expect(canSendReminderForPlan("FREE", 1)).toBe(false);
    expect(canSendReminderForPlan("PRO", 0)).toBe(true);
    expect(canSendReminderForPlan("PRO", 25)).toBe(true);
  });

  it("builds subject and body containing scholarship details", () => {
    const email = buildReminderEmailContent({
      studentName: "Maya",
      scholarshipTitle: "[SAMPLE] STEM Grant",
      provider: "Horizon Tech",
      amount: 5000,
      deadline: new Date("2026-05-13T23:59:59.000Z"),
      daysBefore: 3,
      applicationUrl: "https://example.org/apply",
    });

    expect(email.subject).toContain("3 days");
    expect(email.subject).toContain("[SAMPLE] STEM Grant");
    expect(email.text).toContain("Maya");
    expect(email.text).toContain("$5,000");
    expect(email.html).toContain("https://example.org/apply");
  });
});
