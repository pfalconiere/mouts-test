# ServeRest - Cypress Test Suite

Automated test suite for the [ServeRest](https://serverest.dev) application, covering both API and Frontend (UI) tests using Cypress + JavaScript.

## Prerequisites

- Node.js 18+
- npm

## Installation

```bash
npm install
```

## Running Tests

```bash
# Run all tests (headless)
npx cypress run

# Run only API tests
npx cypress run --spec 'cypress/e2e/api/**'

# Run only Frontend tests
npx cypress run --spec 'cypress/e2e/frontend/**'

# Open Cypress interactive runner
npx cypress open

# Run with HTML report generation
npx cypress run && npm run report:merge && npm run report:generate
```

## Project Structure

```
cypress/
├── e2e/
│   ├── api/
│   │   ├── login.cy.js          # Login endpoint tests (5 tests)
│   │   ├── users.cy.js          # Users CRUD + validation (10 tests)
│   │   ├── products.cy.js       # Products CRUD + auth checks (11 tests)
│   │   └── carts.cy.js          # Carts + inventory behavior (8 tests)
│   └── frontend/
│       ├── login.cy.js          # Login page tests (4 tests)
│       ├── register.cy.js       # User registration tests (3 tests)
│       └── products.cy.js       # Product management tests (5 tests)
├── fixtures/
│   ├── users.json               # User test data
│   └── products.json            # Product test data
└── support/
    ├── e2e.js                   # Support file (imports commands)
    ├── api-commands.js          # API helper commands
    └── gui-commands.js          # UI helper commands
```

**Total: 46 tests** (34 API + 12 Frontend)

## Test Approach

- **PAV Pattern**: Pre-condition, Action, Validation
- **Test Independence**: Each test creates its own data and cleans up after itself
- **Unique Data**: Uses `Date.now()` timestamps in emails/names to avoid collisions
- **Frontend Login Bypass**: Non-login UI tests authenticate via API for speed
- **No Fixed Waits**: Uses Cypress retry-ability instead of `cy.wait(ms)`
- **Cleanup**: `afterEach`/`after` hooks cancel carts and delete test data

## Targets

| Target | URL |
|--------|-----|
| Frontend | https://front.serverest.dev |
| API | https://serverest.dev |

## CI/CD

Tests run automatically on push and pull requests via GitHub Actions. See `.github/workflows/cypress.yml` for configuration.

Artifacts available after each CI run:
- Test videos (`.mp4`)
- Failure screenshots
- HTML test report (downloadable)
