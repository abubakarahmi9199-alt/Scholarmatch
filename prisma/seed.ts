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
    city: "Nationwide",
    maxIncome: 100000,
    applicationUrl: "https://example.org/scholarships/future-innovators-stem",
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
    city: "Austin",
    maxIncome: 80000,
    applicationUrl: "https://example.org/scholarships/austin-civic-leadership",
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
    city: "Nationwide",
    maxIncome: 60000,
    applicationUrl: "https://example.org/scholarships/first-gen-scholars",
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
    city: "Austin",
    maxIncome: null,
    applicationUrl: "https://example.org/scholarships/lone-star-merit",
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
    city: "Nationwide",
    maxIncome: 120000,
    applicationUrl: "https://example.org/scholarships/clean-energy-pioneers",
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
    city: "Boston",
    maxIncome: 110000,
    applicationUrl: "https://example.org/scholarships/boston-biomedical",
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
    city: "Nationwide",
    maxIncome: 90000,
    applicationUrl: "https://example.org/scholarships/digital-equity",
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
    city: "Chicago",
    maxIncome: 85000,
    applicationUrl: "https://example.org/scholarships/chicago-urban-mobility",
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
    city: "Nationwide",
    maxIncome: 75000,
    applicationUrl: "https://example.org/scholarships/rising-star-bursary",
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
    city: "Nationwide",
    maxIncome: null,
    applicationUrl: "https://example.org/scholarships/responsible-computing",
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
    city: "Seattle",
    maxIncome: 100000,
    applicationUrl: "https://example.org/scholarships/seattle-cloud-builders",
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
    city: "Nationwide",
    maxIncome: 65000,
    applicationUrl: "https://example.org/scholarships/transfer-bridge",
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
    city: "New York",
    maxIncome: 95000,
    applicationUrl: "https://example.org/scholarships/ny-media-fund",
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
    city: "Nationwide",
    maxIncome: null,
    applicationUrl: "https://example.org/scholarships/quantitative-finance",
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
    city: "Denver",
    maxIncome: 90000,
    applicationUrl: "https://example.org/scholarships/denver-sustainability",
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
    city: "Austin",
    maxIncome: 100000,
    applicationUrl: "https://example.org/scholarships/austin-women-tech",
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
    city: "Nationwide",
    maxIncome: 70000,
    applicationUrl: "https://example.org/scholarships/humanities-arts",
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
    city: "San Francisco",
    maxIncome: 110000,
    applicationUrl: "https://example.org/scholarships/bay-area-social-impact",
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
    city: "Nationwide",
    maxIncome: null,
    applicationUrl: "https://example.org/scholarships/doctoral-frontier",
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
    city: "Nationwide",
    maxIncome: 30000,
    applicationUrl: "https://example.org/scholarships/equalstudy-relief",
  },
  {
    title: "[SAMPLE] Rural & Regional Healthcare Bursary",
    provider: "Heartland Medical Society",
    description:
      "Sample award for nursing, pre-med, and allied health students committed to underserved communities.",
    amount: 5000,
    deadline: daysFromNow(38),
    minGpa: 3.25,
    eligibleDegrees: "Associate,Bachelors,Masters",
    city: "Nationwide",
    maxIncome: 80000,
    applicationUrl: "https://example.org/scholarships/healthcare-bursary",
  },
  {
    title: "[SAMPLE] Open Source Contributors Scholarship",
    provider: "DevCommons Org",
    description:
      "Sample merit award for student developers maintaining or contributing meaningfully to open source software.",
    amount: 3500,
    deadline: daysFromNow(15),
    minGpa: 2.8,
    eligibleDegrees: "High School,Associate,Bachelors,Masters",
    city: "Nationwide",
    maxIncome: null,
    applicationUrl: "https://example.org/scholarships/open-source-contributors",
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
    city: "Nationwide",
    maxIncome: null,
    applicationUrl: "https://example.org/scholarships/honors-excellence",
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
    city: "Nationwide",
    maxIncome: 120000,
    applicationUrl: "https://example.org/scholarships/venture-builders",
  },
  {
    title: "[SAMPLE] Veteran & Adult Learner Retraining Fund",
    provider: "NextChapter Education",
    description:
      "Sample scholarship supporting adult learners, veterans, and career-switchers returning to higher education.",
    amount: 4200,
    deadline: daysFromNow(42),
    minGpa: 2.6,
    eligibleDegrees: "Associate,Bachelors,Masters",
    city: "Nationwide",
    maxIncome: 95000,
    applicationUrl: "https://example.org/scholarships/nextchapter-fund",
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
    `Seeding ScholarMatch database (mode: ${isReset ? "reset" : "safe-idempotent"})...`
  );

  if (isReset) {
    await prisma.reminderLog.deleteMany();
    await prisma.savedScholarship.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.scholarship.deleteMany();
    await prisma.user.deleteMany();
  }

  let createdCount = 0;
  let existingCount = 0;
  const seededScholarships = [];

  for (const s of SAMPLE_SCHOLARSHIPS) {
    const existing = await prisma.scholarship.findFirst({
      where: { title: s.title },
    });
    if (existing) {
      existingCount += 1;
      seededScholarships.push(existing);
    } else {
      const created = await prisma.scholarship.create({
        data: { ...s, isSample: true },
      });
      createdCount += 1;
      seededScholarships.push(created);
    }
  }

  if (includeDemoUsers) {
    const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
    const demoPasswordHash = await bcrypt.hash("Demo123!", 10);

    await prisma.user.upsert({
      where: { email: "admin@scholarmatch.dev" },
      update: {},
      create: {
        name: "Admin Coordinator",
        email: "admin@scholarmatch.dev",
        passwordHash: adminPasswordHash,
        role: "ADMIN",
        plan: "PRO",
      },
    });

    const demoUser = await prisma.user.upsert({
      where: { email: "demo@scholarmatch.dev" },
      update: {},
      create: {
        name: "Maya Lin",
        email: "demo@scholarmatch.dev",
        passwordHash: demoPasswordHash,
        role: "USER",
        plan: "FREE",
        profile: {
          create: {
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

    const existingDemoSaves = await prisma.savedScholarship.count({
      where: { userId: demoUser.id },
    });

    if (existingDemoSaves === 0 && seededScholarships.length >= 4) {
      await prisma.savedScholarship.createMany({
        data: [
          {
            userId: demoUser.id,
            scholarshipId: seededScholarships[0].id,
            status: "IN_PROGRESS",
            notes: "Drafting personal statement and requesting transcript.",
          },
          {
            userId: demoUser.id,
            scholarshipId: seededScholarships[1].id,
            status: "NOT_STARTED",
            notes: "Need recommendation letter from civic club advisor.",
          },
          {
            userId: demoUser.id,
            scholarshipId: seededScholarships[3].id,
            status: "APPLIED",
            notes:
              "Submitted online application and confirmation receipt saved.",
          },
        ],
      });
    }
  }

  console.log(
    `Seed complete: ${createdCount} [SAMPLE] scholarships created, ${existingCount} already present.${
      includeDemoUsers
        ? " Demo accounts ensured (admin@scholarmatch.dev, demo@scholarmatch.dev)."
        : " Demo users skipped (set SEED_INCLUDE_DEMO_USERS=true to include in production)."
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
