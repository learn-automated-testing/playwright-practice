// Writes a short Markdown summary of test-results/results.json: to $GITHUB_STEP_SUMMARY in CI, else to stdout.
// Module 8: a red pipeline should say what failed on the run page itself, before anyone opens a report.
import { appendFileSync, readFileSync } from "node:fs";

const report = JSON.parse(readFileSync(process.argv[2] ?? "test-results/results.json", "utf8"));
const { expected = 0, unexpected = 0, flaky = 0, skipped = 0, duration = 0 } = report.stats ?? {};

const problems = [];
const walk = (suite, titles) => {
  for (const child of suite.suites ?? []) walk(child, [...titles, child.title]);
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests ?? []) {
      if (t.status !== "unexpected" && t.status !== "flaky") continue;
      const failed = t.results.find((r) => r.status !== "passed" && r.status !== "skipped");
      const message = (failed?.error?.message ?? "").replace(/\u001b\[[0-9;]*m/g, "").split("\n")[0].slice(0, 160);
      problems.push(`| ${t.status === "flaky" ? "⚠️ flaky" : "❌ failed"} | ${t.projectName} | ${[...titles, spec.title].filter(Boolean).join(" › ")} | ${message.replace(/\|/g, "\\|")} |`);
    }
  }
};
for (const suite of report.suites ?? []) walk(suite, [suite.title]);

const lines = [
  "## Playwright results",
  "",
  `✅ ${expected} passed · ❌ ${unexpected} failed · ⚠️ ${flaky} flaky · ⏭️ ${skipped} skipped · ${(duration / 1000).toFixed(0)} s`,
  "",
];
if (problems.length) lines.push("| Status | Project | Test | First error line |", "|---|---|---|---|", ...problems, "");
lines.push("Download **playwright-report** below for traces, screenshots and the full HTML report.", "");

const out = lines.join("\n");
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out);
else process.stdout.write(out);
