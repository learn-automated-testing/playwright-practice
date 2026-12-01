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
```

You need Node.js 22 or later.

## What is where

| Folder | Course module |
|---|---|
| `src/` | Types and helpers (module 1) |
| `tests/module-1/` | TypeScript for testers: tests without a browser |
| `tests/module-2/` | First Playwright tests: shop and login |

`main` grows module by module. Each module also has a solution branch, `solution/module-N`, for the lesson exercises.

## Reports

Every run writes three reports:

- `playwright-report/`: the HTML report for people
- `test-results/results.json` and `test-results/junit.xml`: for tools, such as dashboards or the TestPilot plugin for AI triage

## Checks

```bash
npm run typecheck   # TypeScript
npm run lint        # includes no-floating-promises: a forgotten await is an error
```
