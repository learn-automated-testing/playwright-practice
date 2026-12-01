// Used by `npx playwright merge-reports --config merge.config.ts` in CI: the reports for people and tools,
// built once from the blob reports of every shard (module 8).
export default {
  testDir: "./tests",
  reporter: [
    ["html", { open: "never" }],
    ["json", { outputFile: "test-results/results.json" }],
    ["junit", { outputFile: "test-results/junit.xml" }],
  ],
};
