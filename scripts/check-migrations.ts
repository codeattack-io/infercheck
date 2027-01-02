/** Fails on a migration in drizzle/ that the release still serving production could not run against. */
import { readdirSync, readFileSync } from "fs";
import { join } from "path";

const DRIZZLE_DIR = join(import.meta.dir, "..", "drizzle");

/** File names of non-additive migrations the maintainer approved. */
const APPROVED = new Set<string>([]);

const RULES: { rule: string; pattern: RegExp }[] = [
  { rule: "drops something", pattern: /\bDROP\b(?!\s+NOT\s+NULL)/i },
  { rule: "renames something", pattern: /\bRENAME\b/i },
  { rule: "changes a column type", pattern: /\bALTER\s+COLUMN\s+\S+\s+(SET\s+DATA\s+)?TYPE\b/i },
  { rule: "makes an existing column required", pattern: /\bSET\s+NOT\s+NULL\b/i },
  {
    rule: "adds a required column without a default",
    pattern: /\bADD\s+COLUMN\b(?!.*\bDEFAULT\b).*\bNOT\s+NULL\b/i,
  },
  { rule: "rewrites or deletes data", pattern: /^(UPDATE|DELETE\s+FROM|TRUNCATE)\b/i },
];

const problems = readdirSync(DRIZZLE_DIR)
  .filter((file) => file.endsWith(".sql") && !APPROVED.has(file))
  .flatMap((file) =>
    readFileSync(join(DRIZZLE_DIR, file), "utf8")
      .replace(/--.*$/gm, "")
      .split(";")
      .map((statement) => statement.replace(/\s+/g, " ").trim())
      .flatMap((statement) =>
        RULES.filter(({ pattern }) => pattern.test(statement)).map(({ rule }) => `${file}: ${rule}\n  ${statement}`)
      )
  );

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(
    "\nMigrations run before the new release is deployed, so the previous release must keep working against the new schema." +
      "\nAdd the new column or table first, switch the code, and remove the old one in a later deploy."
  );
  process.exit(1);
}

console.log("All migrations are additive.");
