# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Documentation

- **Implementation Documentation**: See `docs/implementations.md` for detailed documentation of fixes and implementations
  - Patient Account Credit Balance implementation
  - Queue System Member ID investigation
  - Code quality improvements and patterns

## Repository Overview

This monorepo contains all the services and apps developed by MYCURE Inc. for healthcare and medical practice management. The repository is organized into several major sections:

- **apps/**: Frontend applications (Vue.js-based) - mycure, dentalemon, parmago, parmazip, easyjoey, myaccount
- **services/**: Backend services - hapihub, syncd, hl7d, syncbased
- **packages/**: Shared libraries - sdk, sdk-js, sdk-vue3, ui, encryption, philhealth
- **apis/**: API definitions - hapihub
- **web/**: Web applications - cms, doctor, hmo, pxp, prm, pme, and others
- **infra/**: Infrastructure configurations (Kubernetes, Docker)

## Project Structure

The monorepo is managed using [Nx](https://nx.dev/) for task orchestration and dependency management.

- Each app and service is defined with a `project.json` configuration file
- The project uses pnpm for package management with workspace catalogs
- Apps depend on shared packages and services
- Nx provides powerful caching, task running, and dependency graph features
- Build outputs go to `dist/` directories and are git-ignored

## Development Environment Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [pnpm](https://pnpm.io/) (v9 or higher)
- [Nx](https://nx.dev/) (installed as dev dependency)
- [Infisical CLI](https://infisical.com/docs/cli/overview) (optional for secret management)

### Environment Variables

- Backend services use `.env` files (copy from `.env.example`)
- Common variables include MongoDB connection, JWT secrets, storage configuration
- Healthcare-specific: HL7 endpoints, encryption keys for medical records

## Common Commands

### App Development

```bash
# Install all dependencies from root
pnpm install

# Start development server for a specific app
nx serve <app-id>

# Build an app
nx build <app-id>

# Build only (without type checking)
npm run build-only --prefix apps/<app-id>

# Build a desktop app (Tauri)
nx run <app-id>:build-desktop

# Run type checking
nx typecheck <app-id>

# Run linting
nx lint <app-id>

# Run unit tests
nx test <app-id>

# Run E2E tests
nx e2e <app-id>-e2e

# Run a single test file (Vitest)
nx test <app-id> -- <test-file-path>
```

### Service Development

```bash
# Start a service in development mode
nx serve <service-id>

# Build a service
nx build <service-id>

# Run tests (AVA framework)
nx test <service-id>

# Run a single test file (AVA)
nx test <service-id> -- <test-file-path>
```

### General Project Commands

```bash
# Run linting on affected files
nx affected:lint

# Run linting on all files
nx run-many --target=lint --all

# Run type checking on all projects
nx run-many --target=typecheck --all

# Bump versions according to changesets
pnpx covector version

# View project dependency graph
nx graph

# Run affected tests
nx affected:test

# Run affected builds
nx affected:build

# Clear Nx cache
nx reset
```

## Testing

Different services and apps use different testing frameworks:

### Frontend Apps (Vue.js)
- **Unit tests**: Vitest (`nx test <app-id>`)
- **E2E tests**: Cypress (`nx e2e <app-id>-e2e`)
- **Running specific tests**: `nx test <app-id> -- path/to/test.spec.ts`

### Backend Services
- **Framework**: AVA (`nx test <service-id>`)
- **Running specific tests**: `nx test <service-id> -- path/to/test.js`

### Test Commands
```bash
# Run all tests
nx run-many --target=test --all

# Run tests for affected projects
nx affected:test

# Run tests in watch mode (Vitest apps)
nx test <app-id> -- --watch
```

## Architecture

### Frontend Applications

The frontend applications are built with:
- Vue.js 3 (some apps still migrating from v2)
- Vue Router for navigation
- Tailwind CSS for styling
- Vue Query (@tanstack/vue-query) for data fetching
- Pinia for state management
- Vite as build tool
- TypeScript (non-strict mode)

Many apps support multiple deployment targets:
- Web deployment (standard)
- Desktop deployment via Tauri
- Mobile deployment via Capacitor/Quasar (some apps)

### Backend Services

Backend services are primarily Node.js-based with:
- FeathersJS for API framework
- MongoDB for database (with GridFS for file storage)
- SWC for TypeScript compilation
- Healthcare-specific integrations (HL7, FHIR, PhilHealth)

### Key Components

- **hapihub**: Core backend services for healthcare infrastructure
- **syncd**: Data synchronization service
- **hl7d**: HL7 protocol server for healthcare data exchange
- **syncbased**: Real-time synchronization service
- **mycure**: Main clinic management system frontend
- **cms**: Content management system

### Healthcare-Specific Features

- **Data Encryption**: Separate encryption for billing, personal details, and medical records
- **HL7 Integration**: Support for healthcare data exchange standards
- **PhilHealth Integration**: Philippine health insurance integration
- **ICD-10 Support**: Medical coding standards
- **HIPAA Considerations**: Security and privacy compliance features

## Code Style and Conventions

### Linting and Formatting
- ESLint with neostandard base configuration
- Prettier for code formatting (single quotes, 2 spaces, trailing commas)
- Vue.js specific linting rules
- Run `nx lint <project>` before committing

### TypeScript Configuration
- Target: ES2020
- Module: ESNext
- Non-strict mode (be careful with null/undefined checks)
- Path aliases configured in tsconfig.base.json

### Build System Notes
- Frontend apps use `npm run build-only` for builds without type checking
- Backend services compile with SWC for fast builds
- Nx caching enabled for build, test, lint, and typecheck targets

## MCP Preferences

- Use DesktopCommander MCP when possible
- Contact via Discord for intervention if needed
- Update occasionally on progress using Discord

## Important Composables Reference

### Billing
- `useCustomer(filter, opts)` - Fetches billing customer profile for a patient
- `useCreditAccount(filter, opts)` - Fetches credit account details including balance
- `useInvoices(filter, opts)` - Fetches billing invoices
- Service endpoints: `billing/customers`, `billing/credit-accounts`, `billing-invoices`

### Patient Management
- `usePatient(id)` - Fetches patient details
- `usePatients()` - Fetches patient list

### Queue Management
- `useQueue(id)` - Fetches queue details
- `handleEnqueue(data)` - Enqueues a patient (expects patient ID or patient object)

## Mock Data Mode (Development)

The app includes a mock data mode for development without a backend:

### How It Works
- **Enabled by default** in development mode (`import.meta.env.DEV`)
- Intercepts SDK `list()`, `get()`, and `currentUser()` calls
- Returns realistic sample data for common services
- Console logs show `[Mock]` prefix for mocked calls

### To Disable Mock Mode (Use Real Backend)
Set in your `.env` file:
```env
VITE_USE_BACKEND=true
```

### Mock Data Coverage
The following services have mock data (see `src/boot/mock-data.ts`):
- `booking/schedules` - Clinic schedules
- `booking/appointments` - Patient appointments
- `notifications` - System notifications
- `medical-encounters` - Active patient encounters
- `treatment-plans` - Pending treatment plans
- `patients` - Patient records
- `queue-items` - Queue entries
- `organization-members` - Staff members
- `accounts` - User accounts

### Adding More Mock Data
1. Edit `src/boot/mock-data.ts`
2. Add entries to `MOCK_DATA` object (for list queries)
3. Add entries to `MOCK_ITEMS` object (for single-item lookups)

## Sparse Checkout Support

For large codebase management, sparse checkout is supported. See `docs/SPARSE-CLONE-SETUP.md` for configuration details.
