export const DEGREES = [
  "High School",
  "Associate",
  "Bachelors",
  "Masters",
  "PhD",
] as const;

export type Degree = (typeof DEGREES)[number];

export const INCOME_BRACKETS = [
  { value: "UNDER_30K", label: "Under $30,000", maxIncomeValue: 30000 },
  { value: "30K_60K", label: "$30,000 - $60,000", maxIncomeValue: 60000 },
  { value: "60K_100K", label: "$60,000 - $100,000", maxIncomeValue: 100000 },
  { value: "100K_150K", label: "$100,000 - $150,000", maxIncomeValue: 150000 },
  { value: "OVER_150K", label: "Over $150,000", maxIncomeValue: 250000 },
] as const;

export type IncomeBracketValue = (typeof INCOME_BRACKETS)[number]["value"];

export function getIncomeBracketMaxValue(bracket: string): number {
  const found = INCOME_BRACKETS.find((b) => b.value === bracket);
  return found ? found.maxIncomeValue : 250000;
}

export function getIncomeBracketLabel(bracket: string): string {
  const found = INCOME_BRACKETS.find((b) => b.value === bracket);
  return found ? found.label : bracket;
}

export const TRACKER_STATUSES = [
  { value: "SAVED", label: "Saved" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "APPLIED", label: "Applied" },
  { value: "SUBMITTED", label: "Submitted" },
  { value: "SELECTED", label: "Selected" },
  { value: "REJECTED", label: "Rejected" },
] as const;

export type TrackerStatus = (typeof TRACKER_STATUSES)[number]["value"];

export const USER_ROLES = ["STUDENT", "SPONSOR", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const PLANS = ["FREE", "PRO"] as const;
export type PlanType = (typeof PLANS)[number];

export const PLAN_LIMITS = {
  FREE: {
    maxVisibleMatches: 5,
    maxActiveReminders: 1,
    maxSavedScholarships: 5,
    maxTenantScholarships: 3,
    allowIngestionSync: false,
  },
  PRO: {
    maxVisibleMatches: Number.POSITIVE_INFINITY,
    maxActiveReminders: Number.POSITIVE_INFINITY,
    maxSavedScholarships: Number.POSITIVE_INFINITY,
    maxTenantScholarships: Number.POSITIVE_INFINITY,
    allowIngestionSync: true,
  },
} as const;

export const REMINDER_WINDOWS = [7, 3, 1] as const;

export const SAMPLE_CITIES = [
  "Nationwide",
  "Austin",
  "Boston",
  "Chicago",
  "Denver",
  "New York",
  "San Francisco",
  "Seattle",
] as const;

export const SAMPLE_FIELDS_OF_STUDY = [
  "Computer Science",
  "Engineering",
  "STEM",
  "Biomedical & Health",
  "Business & Finance",
  "Urban Planning",
  "Environmental Science",
  "Humanities & Media",
] as const;

export const DEFAULT_STUDENT_ORG_SLUG = "meritpulse-global";
