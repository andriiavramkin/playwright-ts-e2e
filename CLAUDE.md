# CLAUDE.md

Context for Claude Code working in this repository.

## Application under test

Toolshop — https://practicesoftwaretesting.com (public demo shop for automation practice).
- API: https://api.practicesoftwaretesting.com
- Demo customer: customer@practicesoftwaretesting.com / welcome01 (public, documented by the app)
- UI selectors: `data-test` attributes (configured as `testIdAttribute`, use `page.getByTestId`)
- Guest cart id is kept in `sessionStorage.cart_id` — used to verify the UI cart through the API
- Useful endpoints: `POST /users/login`, `GET /users/me`, `GET /products?page=`, `GET /products/{id}`,
  `GET /products/search?q=`, `POST /carts`, `POST /carts/{id}` `{product_id, quantity}`, `GET /carts/{id}`

## Structure

```
src/api/        ApiClient (typed wrapper) + types
src/pages/      Page objects (BasePage, components/Header, Login, Account, Home, Product, Cart)
src/fixtures/   Custom fixtures: page objects, api, authedApi, purchasableProduct
src/config/     env.ts (dotenv, defaults to the public demo)
src/data/       Static test data
tests/api/      API tests (Playwright project "api", no browser)
tests/ui/       UI tests (project "chromium")
.github/workflows/playwright.yml   lint + typecheck gate, then api and chromium in parallel
```

## Conventions

- Import via path aliases: `@fixtures`, `@api/*`, `@pages/*`, `@config/*`, `@data/*`.
- Tests import `test`/`expect` from `@fixtures`, never directly from `@playwright/test`.
- Locators live in page objects; specs only describe behaviour. Use web-first assertions (`await expect(locator)...`).
- Test data comes from the API at runtime (no hard-coded product ids). Each test is independent and parallel-safe.
- Tag one critical test per area with `@smoke`.
- ApiClient: `*Raw` methods return the response (negative tests); helpers assert status and return typed bodies.

## Commands

```bash
npm test             # all
npm run test:api     # API only
npm run test:ui      # UI only
npm run test:smoke
npm run typecheck && npm run lint && npx prettier --check .   # same gate as CI
```

Always run the gate and the affected tests before proposing a commit. Commit in small, logical
conventional commits (`feat:`, `test:`, `ci:`, `docs:`, `chore:`). 

## Status

- Initial framework committed: 13 API + 9 UI tests, all green locally.
- README has an honest "How AI was used" section — keep it accurate as the project evolves.

## Roadmap (next tasks)

1. Authenticated checkout flow (address + payment steps)
2. Invoice download and content validation (exported files)
3. Visual regression for the product page
4. Accessibility checks with `@axe-core/playwright`
5. Coverage thresholds / quality gates in CI
6. Admin area coverage
