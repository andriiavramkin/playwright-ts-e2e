# playwright-ts-e2e

![Playwright Tests](https://github.com/andriiavramkin/playwright-ts-e2e/actions/workflows/playwright.yml/badge.svg)

End-to-end and API test framework built with **Playwright + TypeScript** for
[Toolshop](https://practicesoftwaretesting.com) — a public demo e-commerce app made for test automation practice.

## What it shows

| Area                   | How                                                                                                             |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Page Object Model**  | One class per page in `src/pages`, shared `Header` component, locators via `data-test` ids                      |
| **Custom fixtures**    | Page objects and API clients injected into tests (`src/fixtures`) — specs only describe behaviour               |
| **API testing**        | Typed `ApiClient` for auth, products and carts; positive and negative cases (401, 404)                          |
| **Test data via API**  | Products are picked from the API at runtime instead of hard-coded ids                                           |
| **Cross-layer checks** | The cart created in the UI is verified through the API; UI prices and search results are compared with API data |
| **CI**                 | GitHub Actions: lint + typecheck gate, API and UI suites in parallel, HTML report uploaded as an artifact       |

## Project structure

```
src/
  api/        ApiClient + response types
  pages/      Page objects (+ components/Header)
  fixtures/   Custom Playwright fixtures
  config/     Environment config (.env support)
  data/       Static test data
tests/
  api/        API tests (no browser)
  ui/         Browser tests (Chromium)
```

## Running locally

```bash
npm ci
npx playwright install chromium
npm test                # all tests
npm run test:api        # API only
npm run test:ui         # UI only
npm run test:smoke      # tests tagged @smoke
npm run report          # open the last HTML report
```

Configuration defaults to the public demo and its published demo account. To override, copy `.env.example` to `.env`.

## Test approach

- **Smoke** (`@smoke`): one critical check per area — login, search, add to cart, core API endpoints.
- **Negative paths**: wrong password, missing auth, unknown product, empty search.
- **Data consistency**: the same data is checked on more than one layer (UI ↔ API), because most real bugs sit between layers.
- **Independence**: every test creates what it needs (fresh cart via API, product chosen at runtime) and can run in parallel.

## How AI was used

This project was built with an AI coding assistant (**Claude Code**) as part of my normal workflow:

- AI generated the initial scaffolding (config, folder structure, first page objects and tests).
- I checked the demo app's real selectors and API responses and corrected the generated code where it did not match.
- I ran, debugged and reviewed every test and own the design decisions (what to test, cross-layer checks, test data strategy).
- Tests added later are written by me, with AI used for review and suggestions.

The rule I follow: AI output is a draft — it is not trusted until it has been run and verified against the real application.

## Roadmap

- [ ] Authenticated checkout flow (address + payment steps)
- [ ] Invoice download and content validation
- [ ] Visual regression for the product page
- [ ] Accessibility checks with `@axe-core/playwright`
- [ ] Coverage of the admin area
