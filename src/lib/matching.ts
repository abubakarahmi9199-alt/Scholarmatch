export interface MatchingProfile {
  degree: string;
  gpa: number;
  city: string;
  maxIncomeValue: number;
  fieldOfStudy?: string | null;
}

export type RuleCondition =
  | { field: "gpa"; op: "gte"; value: number; label?: string }
  | { field: "degree"; op: "in"; value: string[]; label?: string }
  | { field: "city"; op: "eq_or_nationwide"; value: string; label?: string }
  | { field: "maxIncomeValue"; op: "lte"; value: number | null; label?: string }
  | { field: "fieldOfStudy"; op: "includes"; value: string[]; label?: string };

export interface RuleGroup {
  operator: "AND" | "OR";
  rules: Array<RuleCondition | RuleGroup>;
}

export interface MatchingScholarship {
  id: string;
  title: string;
  minGpa: number;
  eligibleDegrees: string;
  eligibleFields?: string | null;
  city: string;
  maxIncome: number | null;
  eligibilityRules?: string | null;
  deadline: Date | string;
  amount: number;
}

export interface CriterionEvaluation {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface MatchResult {
  eligible: boolean;
  statusLabel: "Eligible" | "Not Eligible";
  score: number;
  matchedReasons: string[];
  unmetConditions: string[];
  criteriaBreakdown: CriterionEvaluation[];
  passedCriteria: number;
  totalCriteria: number;
}

export function parseCommaSeparatedList(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((d) => d.trim())
    .filter(Boolean);
}

export function parseEligibleDegrees(eligibleDegrees: string): string[] {
  return parseCommaSeparatedList(eligibleDegrees);
}

function isRuleGroup(node: RuleCondition | RuleGroup): node is RuleGroup {
  return "operator" in node && Array.isArray(node.rules);
}

function evaluateCondition(
  profile: MatchingProfile,
  cond: RuleCondition
): { passed: boolean; reason: string; id: string; label: string } {
  switch (cond.field) {
    case "gpa": {
      const passed = profile.gpa >= cond.value;
      const gap = Math.max(0, cond.value - profile.gpa);
      return {
        id: "gpa",
        label: cond.label || "Minimum GPA",
        passed,
        reason: passed
          ? `GPA ${profile.gpa.toFixed(2)} meets minimum ${cond.value.toFixed(2)}`
          : `Minimum GPA ${cond.value.toFixed(2)} required (yours: ${profile.gpa.toFixed(2)}, gap: -${gap.toFixed(2)})`,
      };
    }
    case "degree": {
      const normalizedUserDegree = profile.degree.trim().toLowerCase();
      const passed =
        cond.value.some((d) => d.toLowerCase() === "all") ||
        cond.value.some((d) => d.toLowerCase() === normalizedUserDegree);
      return {
        id: "degree",
        label: cond.label || "Degree Level",
        passed,
        reason: passed
          ? `Degree ${profile.degree} matches (${cond.value.join(", ")})`
          : `Eligible degree: ${cond.value.join(", ")} (yours: ${profile.degree})`,
      };
    }
    case "city": {
      const target = cond.value.trim().toLowerCase();
      const userCity = profile.city.trim().toLowerCase();
      const passed =
        target === "nationwide" ||
        target === "all" ||
        (userCity.length > 0 && target === userCity);
      return {
        id: "city",
        label: cond.label || "Residency / City",
        passed,
        reason: passed
          ? target === "nationwide" || target === "all"
            ? `Open nationwide (covers ${profile.city})`
            : `City ${profile.city} matches requirement`
          : `Restricted to ${cond.value} (yours: ${profile.city})`,
      };
    }
    case "maxIncomeValue": {
      const passed =
        cond.value === null ||
        cond.value === undefined ||
        profile.maxIncomeValue <= cond.value;
      const overBy =
        cond.value !== null && cond.value !== undefined
          ? Math.max(0, profile.maxIncomeValue - cond.value)
          : 0;
      return {
        id: "income",
        label: cond.label || "Household Income",
        passed,
        reason: passed
          ? cond.value === null || cond.value === undefined
            ? "No household income ceiling"
            : `Income ceiling $${profile.maxIncomeValue.toLocaleString()} within $${cond.value.toLocaleString()} cap`
          : `Max household income $${cond.value!.toLocaleString()} (your bracket ceiling: $${profile.maxIncomeValue.toLocaleString()}, over by $${overBy.toLocaleString()})`,
      };
    }
    case "fieldOfStudy": {
      const allowed = cond.value.map((f) => f.toLowerCase());
      if (allowed.length === 0 || allowed.includes("all")) {
        return {
          id: "fieldOfStudy",
          label: cond.label || "Field of Study",
          passed: true,
          reason: "Open to all fields of study",
        };
      }
      const userField = (profile.fieldOfStudy || "").trim().toLowerCase();
      const passed =
        userField.length > 0 &&
        allowed.some(
          (f) => userField.includes(f) || f.includes(userField)
        );
      return {
        id: "fieldOfStudy",
        label: cond.label || "Field of Study",
        passed,
        reason: passed
          ? `Field "${profile.fieldOfStudy}" matches (${cond.value.join(", ")})`
          : userField.length === 0
            ? `Requires field in: ${cond.value.join(", ")} (not specified in profile)`
            : `Requires field in: ${cond.value.join(", ")} (yours: ${profile.fieldOfStudy})`,
      };
    }
  }
}

function evaluateRuleGroup(
  profile: MatchingProfile,
  group: RuleGroup,
  breakdown: CriterionEvaluation[],
  matchedReasons: string[],
  unmetConditions: string[]
): { passed: boolean; passedCount: number; totalCount: number } {
  const results = group.rules.map((rule) => {
    if (isRuleGroup(rule)) {
      return evaluateRuleGroup(
        profile,
        rule,
        breakdown,
        matchedReasons,
        unmetConditions
      );
    }
    const evaluated = evaluateCondition(profile, rule);
    breakdown.push({
      id: evaluated.id,
      label: evaluated.label,
      passed: evaluated.passed,
      detail: evaluated.reason,
    });
    if (evaluated.passed) {
      matchedReasons.push(evaluated.reason);
    } else {
      unmetConditions.push(evaluated.reason);
    }
    return {
      passed: evaluated.passed,
      passedCount: evaluated.passed ? 1 : 0,
      totalCount: 1,
    };
  });

  const passedCount = results.reduce((acc, r) => acc + r.passedCount, 0);
  const totalCount = results.reduce((acc, r) => acc + r.totalCount, 0);
  const groupPassed =
    group.operator === "AND"
      ? results.every((r) => r.passed)
      : results.some((r) => r.passed);

  return {
    passed: groupPassed,
    passedCount,
    totalCount,
  };
}

function buildDefaultRuleGroup(scholarship: MatchingScholarship): RuleGroup {
  const rules: RuleCondition[] = [
    { field: "gpa", op: "gte", value: scholarship.minGpa },
    {
      field: "degree",
      op: "in",
      value: parseEligibleDegrees(scholarship.eligibleDegrees),
    },
    { field: "city", op: "eq_or_nationwide", value: scholarship.city },
    {
      field: "maxIncomeValue",
      op: "lte",
      value: scholarship.maxIncome ?? null,
    },
  ];

  const fields = parseCommaSeparatedList(scholarship.eligibleFields);
  if (fields.length > 0 && !fields.some((f) => f.toLowerCase() === "all")) {
    rules.push({
      field: "fieldOfStudy",
      op: "includes",
      value: fields,
    });
  }

  return {
    operator: "AND",
    rules,
  };
}

export function evaluateMatch(
  profile: MatchingProfile,
  scholarship: MatchingScholarship
): MatchResult {
  let ruleTree: RuleGroup | null = null;

  if (scholarship.eligibilityRules) {
    try {
      const parsed = JSON.parse(scholarship.eligibilityRules) as RuleGroup;
      if (parsed && (parsed.operator === "AND" || parsed.operator === "OR") && Array.isArray(parsed.rules)) {
        ruleTree = parsed;
      }
    } catch {
      ruleTree = null;
    }
  }

  const effectiveTree = ruleTree ?? buildDefaultRuleGroup(scholarship);
  const criteriaBreakdown: CriterionEvaluation[] = [];
  const matchedReasons: string[] = [];
  const unmetConditions: string[] = [];

  const outcome = evaluateRuleGroup(
    profile,
    effectiveTree,
    criteriaBreakdown,
    matchedReasons,
    unmetConditions
  );

  const totalCriteria = Math.max(1, outcome.totalCount);
  const score = Math.round((outcome.passedCount / totalCriteria) * 100);
  const eligible = outcome.passed;

  return {
    eligible,
    statusLabel: eligible ? "Eligible" : "Not Eligible",
    score,
    matchedReasons,
    unmetConditions: eligible ? [] : unmetConditions,
    criteriaBreakdown,
    passedCriteria: outcome.passedCount,
    totalCriteria: outcome.totalCount,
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
