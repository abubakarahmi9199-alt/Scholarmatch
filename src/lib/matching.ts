export interface MatchingProfile {
  degree: string;
  gpa: number;
  city: string;
  maxIncomeValue: number;
}

export interface MatchingScholarship {
  id: string;
  title: string;
  minGpa: number;
  eligibleDegrees: string;
  city: string;
  maxIncome: number | null;
  deadline: Date | string;
  amount: number;
}

export interface MatchResult {
  eligible: boolean;
  statusLabel: "Eligible" | "Not Eligible";
  score: number;
  unmetConditions: string[];
  passedCriteria: number;
  totalCriteria: number;
}

const TOTAL_CRITERIA = 4;

export function parseEligibleDegrees(eligibleDegrees: string): string[] {
  return eligibleDegrees
    .split(",")
    .map((d) => d.trim())
    .filter(Boolean);
}

export function evaluateMatch(
  profile: MatchingProfile,
  scholarship: MatchingScholarship
): MatchResult {
  const unmetConditions: string[] = [];
  let passedCriteria = 0;

  // 1. Minimum GPA check
  if (profile.gpa >= scholarship.minGpa) {
    passedCriteria += 1;
  } else {
    unmetConditions.push(
      `Minimum GPA ${scholarship.minGpa.toFixed(2)} required (yours: ${profile.gpa.toFixed(2)})`
    );
  }

  // 2. Degree level check
  const allowedDegrees = parseEligibleDegrees(scholarship.eligibleDegrees);
  const normalizedUserDegree = profile.degree.trim().toLowerCase();
  const degreeMatches =
    allowedDegrees.some((d) => d.toLowerCase() === "all") ||
    allowedDegrees.some((d) => d.toLowerCase() === normalizedUserDegree);

  if (degreeMatches) {
    passedCriteria += 1;
  } else {
    unmetConditions.push(
      `Eligible degree: ${allowedDegrees.join(", ")} (yours: ${profile.degree})`
    );
  }

  // 3. City / location check
  const normalizedScholarshipCity = scholarship.city.trim().toLowerCase();
  const normalizedUserCity = profile.city.trim().toLowerCase();
  const cityMatches =
    normalizedScholarshipCity === "nationwide" ||
    normalizedScholarshipCity === "all" ||
    (normalizedUserCity.length > 0 &&
      normalizedScholarshipCity === normalizedUserCity);

  if (cityMatches) {
    passedCriteria += 1;
  } else {
    unmetConditions.push(
      `Restricted to ${scholarship.city} (yours: ${profile.city})`
    );
  }

  // 4. Maximum household income check
  const incomeMatches =
    scholarship.maxIncome === null ||
    scholarship.maxIncome === undefined ||
    profile.maxIncomeValue <= scholarship.maxIncome;

  if (incomeMatches) {
    passedCriteria += 1;
  } else {
    unmetConditions.push(
      `Max household income $${scholarship.maxIncome!.toLocaleString()} (your bracket ceiling: $${profile.maxIncomeValue.toLocaleString()})`
    );
  }

  const eligible = unmetConditions.length === 0;
  const score = Math.round((passedCriteria / TOTAL_CRITERIA) * 100);

  return {
    eligible,
    statusLabel: eligible ? "Eligible" : "Not Eligible",
    score,
    unmetConditions,
    passedCriteria,
    totalCriteria: TOTAL_CRITERIA,
  };
}

export function evaluateScholarshipsForProfile<T extends MatchingScholarship>(
  profile: MatchingProfile,
  scholarships: T[]
): Array<T & { match: MatchResult }> {
  return scholarships
    .map((scholarship) => ({
      ...scholarship,
      match: evaluateMatch(profile, scholarship),
    }))
    .sort((a, b) => {
      if (a.match.eligible !== b.match.eligible) {
        return a.match.eligible ? -1 : 1;
      }
      if (b.match.score !== a.match.score) {
        return b.match.score - a.match.score;
      }
      const aDeadline = new Date(a.deadline).getTime();
      const bDeadline = new Date(b.deadline).getTime();
      if (aDeadline !== bDeadline) {
        return aDeadline - bDeadline;
      }
      return b.amount - a.amount;
    });
}
