# Playwright Practice

Example project for the course **[Playwright with TypeScript: From First Test to Framework](https://www.learnautomatedtesting.com/courses/playwright-with-typescript/)** on Learn Automated Testing.

Every test runs against **[practiceautomatedtesting.com](https://practiceautomatedtesting.com)**, a free practice site with:

- a web shop (search, filters, cart, checkout) with `data-testid` attributes
- a login page with practice accounts
- a documented Shop API at `https://practiceautomatedtesting.com/api/shop`, where every client gets its own sandbox (`X-Session-Id`), can start clean with `POST /reset` and can slow responses down with `X-Delay-Ms`

## Get started

```bash
npm ci
npx playwright install
npm test                 # all tests, all browsers
npm run test:chromium    # one browser
npm run test:ui          # UI mode
npm run report           # open the last HTML report
npm run test:smoke       # only the tests tagged @smoke, API and Chromium
```

You need Node.js 22 or later.

## What is where

| Folder | Course module |
|---|---|
| `src/` | Types and helpers (module 1) |
| `tests/module-1/` | TypeScript for testers: tests without a browser |
| `tests/module-2/` | First Playwright tests: shop and login |
| `tests/module-3/` | Debugging: five tests that are broken on the `exercise/debugging` branch |
| `tests/module-4/` | API tests against the Shop API (`*.api.spec.ts`) and a hybrid API + UI test |
| `tests/module-5/` | Network mocking: empty and error states, a failing checkout, slow responses, HAR replay |
| `tests/module-6/` | Visual tests: baselines in `tests/__screenshots__/`, made in Docker |
| `tests/module-7/` | The framework: page objects (`src/pages/`) and fixtures (`tests/fixtures/shop.ts`) |
| `tests/fixtures/` | The `api` fixture: a fresh sandbox (`X-Session-Id`) for every test |
| `tests/module-4/*.setup.ts` | Saves a prepared shop session for the `with-cart` project |

`main` grows module by module and always passes. Exercise branches start from `main` with something broken on purpose, so **their CI runs are red on purpose**:

| Branch | What is broken |
|---|---|
| `exercise/debugging` | Five tests in `tests/module-3/`, each failing for a different reason (module 3, lesson 4) |
| `exercise/flaky` | One test that passes on a fast laptop and fails or turns flaky in CI (module 7, lesson 5) |

## Projects

| Project | Runs | Browser |
|---|---|---|
| `unit` | `tests/module-1/` | none |
| `api` |
| `chromium`, `firefox`, `webkit` | all other tests | one each |

```bash
npx playwright test --project=api   # only the API tests
```

## Reports

Every run writes three reports:

- `playwright-report/`: the HTML report for people
- `test-results/results.json` and `test-results/junit.xml`: for tools, such as dashboards or the TestPilot plugin for AI triage

## Checks

```bash
npm run typecheck   # TypeScript
npm run lint        # includes no-floating-promises: a forgotten await is an error
```

## Visual tests

Screenshots differ per operating system, so the baselines are made and compared in the official Playwright Docker image (Linux, amd64), the same image CI runs in. You need Docker:

```bash
npm run test:visual:update   # make or refresh the baselines in tests/__screenshots__/
npm run test:visual          # compare
```

Outside Docker, on macOS or Windows, the visual tests are skipped. Keep the image tag in `package.json` and the workflow equal to the `@playwright/test` version.

## CI

`.github/workflows/playwright.yml` runs on every push, in the Playwright Docker image:

1. **test**: the suite in two shards (`--shard=1/2` and `--shard=2/2`), side by side. Each shard writes a blob report.
2. **report**: merges the blob reports into one HTML, JSON and JUnit report (`merge.config.ts`), writes a summary of failures and flaky tests to the run page (`scripts/summary.mjs`) and uploads everything as the `playwright-report` artifact.
