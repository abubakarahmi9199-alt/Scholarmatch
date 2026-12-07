import { describe, expect, it } from "vitest";
import {
  evaluateMatch,
  evaluateScholarshipsForProfile,
  type MatchingProfile,
  type MatchingScholarship,
} from "../matching";

const baseProfile: MatchingProfile = {
  degree: "Bachelors",
  gpa: 3.5,
  city: "Austin",
  maxIncomeValue: 60000,
};

const baseScholarship: MatchingScholarship = {
  id: "sch-1",
  title: "[SAMPLE] STEM Excellence Grant",
  minGpa: 3.2,
  eligibleDegrees: "Bachelors,Masters",
  city: "Nationwide",
  maxIncome: 100000,
  deadline: "2027-02-01T00:00:00.000Z",
  amount: 5000,
};

describe("Matching Engine", () => {
  it("returns Eligible and 100% score when all 4 criteria are satisfied", () => {
    const result = evaluateMatch(baseProfile, baseScholarship);

    expect(result.eligible).toBe(true);
    expect(result.statusLabel).toBe("Eligible");
    expect(result.score).toBe(100);
    expect(result.unmetConditions).toEqual([]);
  });

  it("checks city case-insensitively and allows matching city", () => {
    const result = evaluateMatch(
      { ...baseProfile, city: "austin" },
      { ...baseScholarship, city: "Austin" }
    );

    expect(result.eligible).toBe(true);
    expect(result.score).toBe(100);
  });

  it("treats null maxIncome as eligible for any income bracket", () => {
    const result = evaluateMatch(
      { ...baseProfile, maxIncomeValue: 250000 },
      { ...baseScholarship, maxIncome: null }
    );

    expect(result.eligible).toBe(true);
    expect(result.score).toBe(100);
  });

  it("returns Not Eligible, 75% score, and exact unmet condition when GPA is below minimum", () => {
    const result = evaluateMatch(
      { ...baseProfile, gpa: 2.9 },
      baseScholarship
    );

    expect(result.eligible).toBe(false);
    expect(result.statusLabel).toBe("Not Eligible");
    expect(result.score).toBe(75);
    expect(result.unmetConditions).toHaveLength(1);
    expect(result.unmetConditions[0]).toContain("Minimum GPA 3.20 required");
  });

  it("collects all unmet conditions and calculates 0% when all 4 fail", () => {
    const result = evaluateMatch(
      {
        degree: "High School",
        gpa: 2.4,
        city: "Denver",
        maxIncomeValue: 150000,
      },
      {
        ...baseScholarship,
        minGpa: 3.5,
        eligibleDegrees: "Masters,PhD",
        city: "Boston",
        maxIncome: 60000,
      }
    );

    expect(result.eligible).toBe(false);
    expect(result.score).toBe(0);
    expect(result.unmetConditions).toHaveLength(4);
  });

  it("sorts eligible scholarships ahead of partial matches", () => {
    const scholarships: MatchingScholarship[] = [
      { ...baseScholarship, id: "ineligible", minGpa: 3.9, amount: 10000 },
      { ...baseScholarship, id: "eligible", minGpa: 3.0, amount: 3000 },
    ];

    const ranked = evaluateScholarshipsForProfile(baseProfile, scholarships);
    expect(ranked[0].id).toBe("eligible");
    expect(ranked[0].match.eligible).toBe(true);
    expect(ranked[1].id).toBe("ineligible");
    expect(ranked[1].match.eligible).toBe(false);
  });
});
