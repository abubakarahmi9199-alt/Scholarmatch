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
  fieldOfStudy: "Computer Science",
};

const baseScholarship: MatchingScholarship = {
  id: "sch-1",
  title: "[SAMPLE] STEM Excellence Grant",
  minGpa: 3.2,
  eligibleDegrees: "Bachelors,Masters",
  eligibleFields: "Computer Science,STEM",
  city: "Nationwide",
  maxIncome: 100000,
  deadline: "2027-02-01T00:00:00.000Z",
  amount: 5000,
};

describe("MeritPulse Eligibility Rule Engine", () => {
  it("returns Eligible, 100% score, and why-matched reasons when all criteria pass", () => {
    const result = evaluateMatch(baseProfile, baseScholarship);

    expect(result.eligible).toBe(true);
    expect(result.statusLabel).toBe("Eligible");
    expect(result.score).toBe(100);
    expect(result.unmetConditions).toEqual([]);
    expect(result.matchedReasons.length).toBeGreaterThanOrEqual(4);
  });

  it("checks city case-insensitively and allows matching city", () => {
    const result = evaluateMatch(
      { ...baseProfile, city: "austin" },
      { ...baseScholarship, city: "Austin", eligibleFields: "All" }
    );

    expect(result.eligible).toBe(true);
    expect(result.score).toBe(100);
  });

  it("treats null maxIncome as eligible for any income bracket", () => {
    const result = evaluateMatch(
      { ...baseProfile, maxIncomeValue: 250000 },
      { ...baseScholarship, maxIncome: null, eligibleFields: "All" }
    );

    expect(result.eligible).toBe(true);
    expect(result.score).toBe(100);
  });

  it("returns Not Eligible and exact GPA gap when GPA is below minimum", () => {
    const result = evaluateMatch(
      { ...baseProfile, gpa: 2.9 },
      { ...baseScholarship, eligibleFields: "All" }
    );

    expect(result.eligible).toBe(false);
    expect(result.statusLabel).toBe("Not Eligible");
    expect(result.score).toBe(75);
    expect(result.unmetConditions).toHaveLength(1);
    expect(result.unmetConditions[0]).toContain("Minimum GPA 3.20 required");
    expect(result.unmetConditions[0]).toContain("gap: -0.30");
  });

  it("supports composite AND / OR rule groups cleanly", () => {
    const rules = JSON.stringify({
      operator: "AND",
      rules: [
        { field: "gpa", op: "gte", value: 2.8 },
        {
          operator: "OR",
          rules: [
            { field: "fieldOfStudy", op: "includes", value: ["Biomedical"] },
            { field: "gpa", op: "gte", value: 3.4 },
          ],
        },
      ],
    });

    const passViaHighGpa = evaluateMatch(baseProfile, {
      ...baseScholarship,
      eligibilityRules: rules,
    });
    expect(passViaHighGpa.eligible).toBe(true);

    const failOrBranch = evaluateMatch(
      { ...baseProfile, gpa: 3.0, fieldOfStudy: "History" },
      { ...baseScholarship, eligibilityRules: rules }
    );
    expect(failOrBranch.eligible).toBe(false);
  });

  it("collects all unmet conditions when every rule fails", () => {
    const result = evaluateMatch(
      {
        degree: "High School",
        gpa: 2.4,
        city: "Denver",
        maxIncomeValue: 150000,
        fieldOfStudy: "Art",
      },
      {
        ...baseScholarship,
        minGpa: 3.5,
        eligibleDegrees: "Masters,PhD",
        eligibleFields: "Computer Science",
        city: "Boston",
        maxIncome: 60000,
      }
    );

    expect(result.eligible).toBe(false);
    expect(result.score).toBe(0);
    expect(result.unmetConditions).toHaveLength(5);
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
