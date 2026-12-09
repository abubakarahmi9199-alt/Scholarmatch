import { z } from "zod";
import { DEGREES, INCOME_BRACKETS, TRACKER_STATUSES } from "./constants";

const degreeValues = DEGREES as unknown as [string, ...string[]];
const incomeValues = INCOME_BRACKETS.map((b) => b.value) as [
  string,
  ...string[],
];
const trackerValues = TRACKER_STATUSES.map((s) => s.value) as [
  string,
  ...string[],
];

export const signupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name must be under 80 characters"),
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address")
      .toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(100, "Password is too long"),
    role: z.enum(["STUDENT", "SPONSOR"]).optional().default("STUDENT"),
    organizationName: z
      .string()
      .trim()
      .max(100, "Organization name must be under 100 characters")
      .optional()
      .or(z.literal("")),
  })
  .refine(
    (data) =>
      data.role !== "SPONSOR" ||
      (typeof data.organizationName === "string" &&
        data.organizationName.trim().length >= 2),
    {
      message: "Organization name is required for Sponsor accounts",
      path: ["organizationName"],
    }
  );

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const verifyEmailSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Verification code must be 6 digits")
    .optional(),
  token: z.string().trim().min(10).optional(),
  email: z.string().trim().email().toLowerCase().optional(),
});

export const profileSchema = z.object({
  degree: z.enum(degreeValues, {
    message: "Please select a valid degree level",
  }),
  gpa: z.coerce
    .number()
    .min(0, "GPA must be at least 0.0")
    .max(4.0, "GPA cannot exceed 4.0"),
  city: z
    .string()
    .trim()
    .min(2, "City must be at least 2 characters")
    .max(80, "City name is too long"),
  incomeBracket: z.enum(incomeValues, {
    message: "Please select an income bracket",
  }),
  fieldOfStudy: z
    .string()
    .trim()
    .max(100, "Field of study must be under 100 characters")
    .optional()
    .or(z.literal("")),
});

export const saveScholarshipSchema = z.object({
  scholarshipId: z.string().min(1, "Scholarship ID is required"),
  status: z.enum(trackerValues).optional().default("SAVED"),
  notes: z.string().max(1000, "Notes must be under 1000 characters").optional(),
});

export const updateTrackerSchema = z.object({
  status: z.enum(trackerValues).optional(),
  notes: z.string().max(1000, "Notes must be under 1000 characters").optional(),
});

export const scholarshipAdminSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(160),
  provider: z.string().trim().min(2, "Provider is required").max(120),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000),
  amount: z.coerce
    .number()
    .int()
    .min(100, "Amount must be at least $100")
    .max(500000),
  deadline: z.string().min(1, "Deadline is required"),
  minGpa: z.coerce.number().min(0).max(4.0),
  eligibleDegrees: z
    .string()
    .trim()
    .min(2, "Specify at least one eligible degree"),
  eligibleFields: z
    .string()
    .trim()
    .min(2, "Specify eligible fields or All")
    .max(200)
    .optional()
    .default("All"),
  city: z.string().trim().min(2, "City or Nationwide is required").max(80),
  maxIncome: z
    .union([
      z.coerce.number().int().min(0).max(1000000),
      z.null(),
      z.literal(""),
    ])
    .transform((val) => (val === "" || val === null ? null : Number(val))),
  visibility: z.enum(["PUBLIC", "TENANT"]).optional().default("PUBLIC"),
  eligibilityRules: z.string().max(4000).nullable().optional(),
  applicationUrl: z.string().trim().url("Please enter a valid URL"),
  isSample: z.boolean().optional().default(false),
});

export const ingestedScholarshipItemSchema = z.object({
  externalId: z.string().trim().min(1).max(120),
  title: z.string().trim().min(3).max(160),
  provider: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(2000),
  amount: z.coerce.number().int().min(100).max(500000),
  deadline: z.string().min(1),
  minGpa: z.coerce.number().min(0).max(4.0),
  eligibleDegrees: z.string().trim().min(2),
  eligibleFields: z.string().trim().optional().default("All"),
  city: z.string().trim().min(2).max(80),
  maxIncome: z.number().int().min(0).max(1000000).nullable().optional(),
  applicationUrl: z.string().trim().url(),
  visibility: z.enum(["PUBLIC", "TENANT"]).optional().default("PUBLIC"),
  isSample: z.boolean().optional().default(true),
});

export const ingestionRequestSchema = z.object({
  sourceName: z.string().trim().min(2).max(80).default("partner-grants-feed"),
  items: z.array(ingestedScholarshipItemSchema).optional(),
});
