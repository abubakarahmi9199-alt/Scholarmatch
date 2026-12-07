import { execSync } from "node:child_process";

const databaseUrl = process.env.DATABASE_URL || "";
const isPostgres =
  databaseUrl.startsWith("postgres://") ||
  databaseUrl.startsWith("postgresql://");

const schemaPath = isPostgres
  ? "prisma/schema.postgresql.prisma"
  : "prisma/schema.prisma";

console.log(
  `[ScholarMatch Prisma] Using ${isPostgres ? "PostgreSQL" : "SQLite"} schema (${schemaPath})`
);

execSync(`npx prisma generate --schema=${schemaPath}`, { stdio: "inherit" });

if (process.env.PRISMA_AUTO_PUSH === "true") {
  console.log("[ScholarMatch Prisma] Running prisma db push...");
  execSync(`npx prisma db push --schema=${schemaPath}`, { stdio: "inherit" });
}
