import tseslint from "typescript-eslint";

// One rule matters most for Playwright: a promise you forget to await (module 1, lesson 3).
export default tseslint.config(
  { ignores: ["node_modules", "playwright-report", "test-results"] },
  {
    files: ["**/*.ts"],
    extends: [tseslint.configs.base],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/await-thenable": "error",
    },
  },
);
