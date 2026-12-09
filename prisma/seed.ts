import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const date = new Date();
  date.setUTCHours(23, 59, 59, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

const SAMPLE_SCHOLARSHIPS = [
  {
    title: "[SAMPLE] Future Innovators STEM Grant",
    provider: "Horizon Tech Foundation",
    description:
      "Sample scholarship supporting undergraduate and graduate students pursuing degrees in computer science, engineering, or applied mathematics.",
    amount: 5000,
    deadline: daysFromNow(3),
    minGpa: 3.2,
    eligibleDegrees: "Bachelors,Masters",
    eligibleFields: "Computer Science,Engineering,STEM",
    city: "Nationwide",
    maxIncome: 100000,
    applicationUrl: "https://example.org/scholarships/future-innovators-stem",
    orgSlug: "horizon-tech-foundation",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Austin Civic Leadership Award",
    provider: "Austin Community Endowment",
    description:
      "Sample scholarship for Austin-area college students demonstrating leadership in neighborhood initiatives and civic engagement.",
    amount: 3500,
    deadline: daysFromNow(7),
    minGpa: 3.0,
    eligibleDegrees: "Associate,Bachelors",
    eligibleFields: "All",
    city: "Austin",
    maxIncome: 80000,
    applicationUrl: "https://example.org/scholarships/austin-civic-leadership",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] First-Generation Scholars Fund",
    provider: "National Access Alliance",
    description:
      "Sample need-based award helping first-generation students cover tuition, textbooks, and housing expenses.",
    amount: 7500,
    deadline: daysFromNow(1),
    minGpa: 2.8,
    eligibleDegrees: "High School,Associate,Bachelors",
    eligibleFields: "All",
    city: "Nationwide",
    maxIncome: 60000,
    applicationUrl: "https://example.org/scholarships/first-gen-scholars",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Lone Star Merit Fellowship",
    provider: "Texas Educational Trust",
    description:
      "Sample merit-focused scholarship recognizing high academic achievement among Austin undergraduate students.",
    amount: 4000,
    deadline: daysFromNow(14),
    minGpa: 3.5,
    eligibleDegrees: "Bachelors",
    eligibleFields: "All",
    city: "Austin",
    maxIncome: null,
    applicationUrl: "https://example.org/scholarships/lone-star-merit",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Clean Energy Pioneers Scholarship",
    provider: "GreenGrid Initiative",
    description:
      "Sample award for students researching renewable energy, grid modernization, or environmental policy.",
    amount: 6000,
    deadline: daysFromNow(18),
    minGpa: 3.3,
    eligibleDegrees: "Bachelors,Masters,PhD",
    eligibleFields: "Environmental Science,Engineering,STEM",
    city: "Nationwide",
    maxIncome: 120000,
    applicationUrl: "https://example.org/scholarships/clean-energy-pioneers",
    orgSlug: "greengrid-civic-trust",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Horizon Tech Private Cohort Grant",
    provider: "Horizon Tech Foundation",
    description:
      "Tenant-isolated sponsor fellowship reserved exclusively for Horizon Tech Foundation partner cohort members.",
    amount: 9000,
    deadline: daysFromNow(12),
    minGpa: 3.3,
    eligibleDegrees: "Bachelors,Masters",
    eligibleFields: "Computer Science,Engineering,STEM",
    city: "Nationwide",
    maxIncome: 150000,
    applicationUrl: "https://example.org/scholarships/horizon-private-cohort",
    orgSlug: "horizon-tech-foundation",
    visibility: "TENANT",
  },
  {
    title: "[SAMPLE] GreenGrid Internal Fellows Stipend",
    provider: "GreenGrid Civic Trust",
    description:
      "Tenant-isolated scholarship visible strictly to GreenGrid Civic Trust workspace members.",
    amount: 6500,
    deadline: daysFromNow(16),
    minGpa: 3.1,
    eligibleDegrees: "Bachelors,Masters",
    eligibleFields: "Environmental Science,Urban Planning",
    city: "Nationwide",
    maxIncome: 100000,
    applicationUrl: "https://example.org/scholarships/greengrid-internal",
    orgSlug: "greengrid-civic-trust",
    visibility: "TENANT",
  },
  {
    title: "[SAMPLE] Boston Biomedical Excellence Award",
    provider: "New England Life Sciences Guild",
    description:
      "Sample grant for Boston students studying biology, public health, nursing, or biomedical engineering.",
    amount: 8000,
    deadline: daysFromNow(22),
    minGpa: 3.6,
    eligibleDegrees: "Bachelors,Masters,PhD",
    eligibleFields: "Biomedical & Health,STEM",
    city: "Boston",
    maxIncome: 110000,
    applicationUrl: "https://example.org/scholarships/boston-biomedical",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Digital Equity & Design Stipend",
    provider: "OpenWeb Collective",
    description:
      "Sample scholarship supporting students building accessible digital products and human-centered software.",
    amount: 2500,
    deadline: daysFromNow(10),
    minGpa: 2.75,
    eligibleDegrees: "Associate,Bachelors,Masters",
    eligibleFields: "Computer Science,Humanities & Media,STEM",
    city: "Nationwide",
    maxIncome: 90000,
    applicationUrl: "https://example.org/scholarships/digital-equity",
    orgSlug: "horizon-tech-foundation",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Chicago Urban Mobility Grant",
    provider: "Midwest Transit Forum",
    description:
      "Sample scholarship for Chicago students in urban planning, civil engineering, or public administration.",
    amount: 4500,
    deadline: daysFromNow(26),
    minGpa: 3.1,
    eligibleDegrees: "Bachelors,Masters",
    eligibleFields: "Urban Planning,Engineering",
    city: "Chicago",
    maxIncome: 85000,
    applicationUrl: "https://example.org/scholarships/chicago-urban-mobility",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] High School Rising Star Bursary",
    provider: "BrightPath Foundation",
    description:
      "Sample transition scholarship for graduating high school seniors entering an accredited college program.",
    amount: 2000,
    deadline: daysFromNow(12),
    minGpa: 3.0,
    eligibleDegrees: "High School",
    eligibleFields: "All",
    city: "Nationwide",
    maxIncome: 75000,
    applicationUrl: "https://example.org/scholarships/rising-star-bursary",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] AI & Responsible Computing Fellowship",
    provider: "CivicAI Institute",
    description:
      "Sample fellowship for graduate researchers working on AI safety, fairness, and interpretable machine learning.",
    amount: 12000,
    deadline: daysFromNow(30),
    minGpa: 3.7,
    eligibleDegrees: "Masters,PhD",
    eligibleFields: "Computer Science,STEM",
    city: "Nationwide",
    maxIncome: null,
    applicationUrl: "https://example.org/scholarships/responsible-computing",
    orgSlug: "horizon-tech-foundation",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Seattle Cloud Builders Scholarship",
    provider: "Pacific Northwest Tech Council",
    description:
      "Sample award for Seattle students specializing in distributed systems, cloud infrastructure, or cybersecurity.",
    amount: 5500,
    deadline: daysFromNow(16),
    minGpa: 3.25,
    eligibleDegrees: "Bachelors,Masters",
    eligibleFields: "Computer Science,Engineering",
    city: "Seattle",
    maxIncome: 100000,
    applicationUrl: "https://example.org/scholarships/seattle-cloud-builders",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Community College Transfer Bridge",
    provider: "Pathway Higher Ed",
    description:
      "Sample scholarship supporting Associate degree students transferring into four-year university programs.",
    amount: 3000,
    deadline: daysFromNow(20),
    minGpa: 2.9,
    eligibleDegrees: "Associate",
    eligibleFields: "All",
    city: "Nationwide",
    maxIncome: 65000,
    applicationUrl: "https://example.org/scholarships/transfer-bridge",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] New York Media & Journalism Fund",
    provider: "Metro Press Association",
    description:
      "Sample scholarship for New York City students pursuing investigative journalism, digital media, or communications.",
    amount: 4000,
    deadline: daysFromNow(25),
    minGpa: 3.1,
    eligibleDegrees: "Bachelors,Masters",
    eligibleFields: "Humanities & Media",
    city: "New York",
    maxIncome: 95000,
    applicationUrl: "https://example.org/scholarships/ny-media-fund",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Women in Quantitative Finance Award",
    provider: "Meridian Capital Scholars",
    description:
      "Sample merit scholarship for undergraduate students excelling in mathematics, statistics, economics, or finance.",
    amount: 6500,
    deadline: daysFromNow(35),
    minGpa: 3.55,
    eligibleDegrees: "Bachelors",
    eligibleFields: "Business & Finance,STEM",
    city: "Nationwide",
    maxIncome: null,
    applicationUrl: "https://example.org/scholarships/quantitative-finance",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Denver Mountain West Sustainability Award",
    provider: "Front Range Ecology Fund",
    description:
      "Sample grant for Denver students studying forestry, hydrology, earth sciences, or climate resilience.",
    amount: 3200,
    deadline: daysFromNow(28),
    minGpa: 3.0,
    eligibleDegrees: "Bachelors,Masters",
    eligibleFields: "Environmental Science,STEM",
    city: "Denver",
    maxIncome: 90000,
    applicationUrl: "https://example.org/scholarships/denver-sustainability",
    orgSlug: "greengrid-civic-trust",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Austin Women in Tech Scholarship",
    provider: "Silicon Hills Coalition",
    description:
      "Sample award for Austin students building careers in software engineering, data science, or product design.",
    amount: 4500,
    deadline: daysFromNow(9),
    minGpa: 3.2,
    eligibleDegrees: "Associate,Bachelors,Masters",
    eligibleFields: "Computer Science,Engineering,STEM",
    city: "Austin",
    maxIncome: 100000,
    applicationUrl: "https://example.org/scholarships/austin-women-tech",
    orgSlug: "horizon-tech-foundation",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] National Humanities & Arts Stipend",
    provider: "Civic Arts Foundation",
    description:
      "Sample scholarship supporting creative writing, history, philosophy, and fine arts students nationwide.",
    amount: 2800,
    deadline: daysFromNow(40),
    minGpa: 3.0,
    eligibleDegrees: "Bachelors,Masters",
    eligibleFields: "Humanities & Media",
    city: "Nationwide",
    maxIncome: 70000,
    applicationUrl: "https://example.org/scholarships/humanities-arts",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Bay Area Social Impact Fellowship",
    provider: "Golden Gate Philanthropy",
    description:
      "Sample award for San Francisco students launching community health, education, or nonprofit technology projects.",
    amount: 7000,
    deadline: daysFromNow(33),
    minGpa: 3.4,
    eligibleDegrees: "Bachelors,Masters",
    eligibleFields: "All",
    city: "San Francisco",
    maxIncome: 110000,
    applicationUrl: "https://example.org/scholarships/bay-area-social-impact",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Doctoral Frontier Research Grant",
    provider: "Academy of Applied Sciences",
    description:
      "Sample dissertation completion award for PhD candidates conducting original laboratory or computational research.",
    amount: 15000,
    deadline: daysFromNow(45),
    minGpa: 3.8,
    eligibleDegrees: "PhD",
    eligibleFields: "All",
    city: "Nationwide",
    maxIncome: null,
    applicationUrl: "https://example.org/scholarships/doctoral-frontier",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Low-Income Student Textbook & Tech Relief",
    provider: "EqualStudy Initiative",
    description:
      "Sample micro-grant covering laptops, software licenses, and course materials for lower-income students.",
    amount: 1500,
    deadline: daysFromNow(5),
    minGpa: 2.5,
    eligibleDegrees: "High School,Associate,Bachelors",
    eligibleFields: "All",
    city: "Nationwide",
    maxIncome: 30000,
    applicationUrl: "https://example.org/scholarships/equalstudy-relief",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Open Source Contributors Scholarship",
    provider: "DevCommons Org",
    description:
      "Sample merit award for student developers maintaining or contributing meaningfully to open source software (uses composite AND/OR rule group).",
    amount: 3500,
    deadline: daysFromNow(15),
    minGpa: 2.8,
    eligibleDegrees: "High School,Associate,Bachelors,Masters",
    eligibleFields: "Computer Science,Engineering,STEM",
    city: "Nationwide",
    maxIncome: null,
    eligibilityRules: JSON.stringify({
      operator: "AND",
      rules: [
        { field: "gpa", op: "gte", value: 2.8 },
        {
          field: "degree",
          op: "in",
          value: ["High School", "Associate", "Bachelors", "Masters"],
        },
        {
          operator: "OR",
          rules: [
            {
              field: "fieldOfStudy",
              op: "includes",
              value: ["Computer Science", "Engineering", "STEM"],
            },
            { field: "gpa", op: "gte", value: 3.5, label: "High-Merit Waiver GPA" },
          ],
        },
      ],
    }),
    applicationUrl: "https://example.org/scholarships/open-source-contributors",
    orgSlug: "horizon-tech-foundation",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Honors Academic Excellence Award",
    provider: "National Honor Scholars",
    description:
      "Sample competitive merit scholarship for top-performing undergraduates across all accredited universities.",
    amount: 10000,
    deadline: daysFromNow(50),
    minGpa: 3.9,
    eligibleDegrees: "Bachelors",
    eligibleFields: "All",
    city: "Nationwide",
    maxIncome: null,
    applicationUrl: "https://example.org/scholarships/honors-excellence",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
  {
    title: "[SAMPLE] Entrepreneurship & Venture Builders Grant",
    provider: "Founders Campus Network",
    description:
      "Sample grant for student founders developing early-stage campus ventures or social enterprises.",
    amount: 4000,
    deadline: daysFromNow(21),
    minGpa: 3.0,
    eligibleDegrees: "Bachelors,Masters",
    eligibleFields: "Business & Finance,Computer Science,All",
    city: "Nationwide",
    maxIncome: 120000,
    applicationUrl: "https://example.org/scholarships/venture-builders",
    orgSlug: "meritpulse-global",
    visibility: "PUBLIC",
  },
];

async function main() {
  const isReset =
    process.argv.includes("--reset") || process.env.SEED_RESET === "true";
  const isProd = process.env.NODE_ENV === "production";
  const includeDemoUsers =
    !isProd || process.env.SEED_INCLUDE_DEMO_USERS === "true";

  if (isReset && isProd) {
    throw new Error(
      "Refusing to run destructive --reset seed in production (NODE_ENV=production)."
    );
  }

  console.log(
    `Seeding MeritPulse database (mode: ${isReset ? "reset" : "safe-idempotent"})...`
  );

  if (isReset) {
    await prisma.analyticsEvent.deleteMany();
    await prisma.billingEvent.deleteMany();
    await prisma.ingestionRun.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.reminderLog.deleteMany();
    await prisma.userScholarship.deleteMany();
    await prisma.verificationToken.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.scholarship.deleteMany();
    await prisma.user.deleteMany();
    await prisma.organization.deleteMany();
  }

  const globalOrg = await prisma.organization.upsert({
    where: { slug: "meritpulse-global" },
    update: {},
    create: {
      name: "MeritPulse Global Scholars",
      slug: "meritpulse-global",
      type: "UNIVERSITY",
      plan: "PRO",
    },
  });

  const horizonOrg = await prisma.organization.upsert({
    where: { slug: "horizon-tech-foundation" },
    update: {},
    create: {
      name: "Horizon Tech Foundation",
      slug: "horizon-tech-foundation",
      type: "SPONSOR",
      plan: "PRO",
    },
  });

  const greenGridOrg = await prisma.organization.upsert({
    where: { slug: "greengrid-civic-trust" },
    update: {},
    create: {
      name: "GreenGrid Civic Trust",
      slug: "greengrid-civic-trust",
      type: "SPONSOR",
      plan: "FREE",
    },
  });

  const orgBySlug = new Map([
    [globalOrg.slug, globalOrg.id],
    [horizonOrg.slug, horizonOrg.id],
    [greenGridOrg.slug, greenGridOrg.id],
  ]);

  let createdCount = 0;
  let existingCount = 0;
  const seededScholarships = [];

  for (const s of SAMPLE_SCHOLARSHIPS) {
    const { orgSlug, ...fields } = s;
    const organizationId = orgBySlug.get(orgSlug) ?? globalOrg.id;

    const existing = await prisma.scholarship.findFirst({
      where: { title: s.title },
    });
    if (existing) {
      existingCount += 1;
      seededScholarships.push(existing);
    } else {
      const created = await prisma.scholarship.create({
        data: {
          ...fields,
          organizationId,
          isSample: true,
          status: "ACTIVE",
        },
      });
      createdCount += 1;
      seededScholarships.push(created);
    }
  }

  if (includeDemoUsers) {
    const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
    const sponsorPasswordHash = await bcrypt.hash("Sponsor123!", 10);
    const demoPasswordHash = await bcrypt.hash("Demo123!", 10);

    const adminUser = await prisma.user.upsert({
      where: { email: "admin@meritpulse.dev" },
      update: {},
      create: {
        name: "Elena Vance (Platform Admin)",
        email: "admin@meritpulse.dev",
        passwordHash: adminPasswordHash,
        role: "ADMIN",
        plan: "PRO",
        organizationId: globalOrg.id,
        emailVerified: true,
        emailVerifiedAt: new Date(),
      },
    });

    const sponsorUser = await prisma.user.upsert({
      where: { email: "sponsor@meritpulse.dev" },
      update: {},
      create: {
        name: "Marcus Chen (Horizon Sponsor)",
        email: "sponsor@meritpulse.dev",
        passwordHash: sponsorPasswordHash,
        role: "SPONSOR",
        plan: "PRO",
        organizationId: horizonOrg.id,
        emailVerified: true,
        emailVerifiedAt: new Date(),
      },
    });

    const demoStudent = await prisma.user.upsert({
      where: { email: "student@meritpulse.dev" },
      update: {},
      create: {
        name: "Maya Lin",
        email: "student@meritpulse.dev",
        passwordHash: demoPasswordHash,
        role: "STUDENT",
        plan: "FREE",
        organizationId: globalOrg.id,
        emailVerified: true,
        emailVerifiedAt: new Date(),
        profile: {
          create: {
            organizationId: globalOrg.id,
            degree: "Bachelors",
            gpa: 3.65,
            city: "Austin",
            incomeBracket: "30K_60K",
            maxIncomeValue: 60000,
            fieldOfStudy: "Computer Science",
          },
        },
      },
    });

    const existingDemoSaves = await prisma.userScholarship.count({
      where: { userId: demoStudent.id },
    });

    if (existingDemoSaves === 0 && seededScholarships.length >= 4) {
      await prisma.userScholarship.createMany({
        data: [
          {
            userId: demoStudent.id,
            organizationId: globalOrg.id,
            scholarshipId: seededScholarships[0].id,
            status: "IN_PROGRESS",
            notes: "Drafting personal statement and requesting transcript.",
          },
          {
            userId: demoStudent.id,
            organizationId: globalOrg.id,
            scholarshipId: seededScholarships[1].id,
            status: "SAVED",
            notes: "Need recommendation letter from civic club advisor.",
          },
          {
            userId: demoStudent.id,
            organizationId: globalOrg.id,
            scholarshipId: seededScholarships[3].id,
            status: "SUBMITTED",
            notes:
              "Submitted online application and confirmation receipt saved.",
          },
        ],
      });
    }

    const existingNotifCount = await prisma.notification.count({
      where: { userId: demoStudent.id },
    });
    if (existingNotifCount === 0) {
      await prisma.notification.createMany({
        data: [
          {
            userId: demoStudent.id,
            organizationId: globalOrg.id,
            type: "REMINDER",
            title: "3 days left: [SAMPLE] Future Innovators STEM Grant",
            message:
              "Award $5,000 from Horizon Tech Foundation closes in 3 days.",
            link: "/tracker",
            channel: "IN_APP",
          },
          {
            userId: demoStudent.id,
            organizationId: globalOrg.id,
            type: "SYSTEM",
            title: "Welcome to MeritPulse",
            message:
              "Your student profile matched multiple scholarships. Review your match scores and unmet gaps.",
            link: "/matches",
            channel: "IN_APP",
          },
        ],
      });
    }

    const existingEventsCount = await prisma.analyticsEvent.count();
    if (existingEventsCount === 0) {
      await prisma.analyticsEvent.createMany({
        data: [
          {
            userId: demoStudent.id,
            organizationId: globalOrg.id,
            eventName: "user_signed_up",
            properties: JSON.stringify({ role: "STUDENT" }),
          },
          {
            userId: demoStudent.id,
            organizationId: globalOrg.id,
            eventName: "email_verified",
            properties: JSON.stringify({ method: "seed" }),
          },
          {
            userId: demoStudent.id,
            organizationId: globalOrg.id,
            eventName: "profile_updated",
            properties: JSON.stringify({ degree: "Bachelors", gpa: 3.65 }),
          },
          {
            userId: sponsorUser.id,
            organizationId: horizonOrg.id,
            eventName: "scholarship_created",
            properties: JSON.stringify({ title: "[SAMPLE] Future Innovators STEM Grant" }),
          },
          {
            userId: adminUser.id,
            organizationId: globalOrg.id,
            eventName: "plan_upgraded",
            properties: JSON.stringify({ plan: "PRO" }),
          },
        ],
      });
    }
  }

  console.log(
    `Seed complete: 3 workspaces, ${createdCount} [SAMPLE] scholarships created, ${existingCount} already present.${
      includeDemoUsers
        ? " Demo accounts ensured (student@meritpulse.dev, sponsor@meritpulse.dev, admin@meritpulse.dev)."
        : " Demo users skipped."
    }`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
