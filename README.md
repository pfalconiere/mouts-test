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

Tests run automatically on push and pull requests to `main` via GitHub Actions.

### Pipeline Overview

The workflow (`.github/workflows/cypress.yml`) executes the following steps:

1. Checkout code and install dependencies
2. Run all 46 Cypress tests in headless mode
3. Merge individual JSON reports into a single file
4. Generate an HTML report with test run number and timestamp in the title
5. Upload artifacts

### Artifacts

After each pipeline run, three artifacts are available for download:

| Artifact | Description | Retention |
|----------|-------------|-----------|
| **cypress-videos** | Screen recordings of every spec file (`.mp4`) | 7 days |
| **cypress-screenshots** | Screenshots of failed tests (only on failure) | 7 days |
| **cypress-test-report** | Full HTML report with results, durations and details | 30 days |

### How to Download Artifacts

1. Go to the repository on GitHub
2. Click the **Actions** tab
3. Select the desired workflow run (e.g. the latest "Cypress Tests")
4. Scroll down to the **Artifacts** section at the bottom of the run page
5. Click on the artifact name to download the `.zip` file

You can also download via CLI:

```bash
# List recent runs
gh run list

# Download all artifacts from the latest run
gh run download <run-id>

# Download only the HTML report
gh run download <run-id> -n cypress-test-report

# Download only the videos
gh run download <run-id> -n cypress-videos
```

### Local Report Generation

To generate the HTML report locally after running tests:

```bash
npx cypress run
npm run report:merge
npm run report:generate
# Report saved to cypress/reports/html/report.html
```
