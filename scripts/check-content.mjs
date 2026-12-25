// Fails if an email address, phone number, em-dash or secret slips into the repo.
// Run it before every commit: npm run check

import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const files = execSync("git ls-files --cached --others --exclude-standard", { encoding: "utf8" })
  .split("\n")
  .filter((f) => f && existsSync(f) && /\.(tsx?|mjs|css|md|json|svg|html)$/.test(f) && f !== "package-lock.json");

const rules = [
  ["email address", /[\w.+-]+@[\w-]+\.(com|me|org|net|dev|ai|io|in)\b/i],
  ["mailto link", /mailto:(?!\/)/i],
  ["phone number", /\+\d{2}[\s-]?\d{5}[\s-]?\d{5}/],
  ["em-dash", /\u2014/],
  ["possible secret", /\b(sk-|re_|ghp_|AKIA)[A-Za-z0-9]{12,}/],
];

const problems = [];
for (const f of files) {
  if (f === "scripts/check-content.mjs") continue;
  readFileSync(f, "utf8")
    .split("\n")
    .forEach((line, i) => {
      for (const [name, re] of rules) {
        if (re.test(line) && !line.includes("users.noreply.github.com")) problems.push(`${f}:${i + 1}  ${name}`);
      }
    });
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Checked ${files.length} files. No emails, phone numbers, em-dashes or secrets.`);
