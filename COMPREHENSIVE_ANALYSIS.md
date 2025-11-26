# DentaLemon Application - Comprehensive Analysis

> **Generated:** 2025-11-23
> **Purpose:** Exhaustive documentation for AI-assisted development and onboarding
> **Total Source Files:** ~274 (Vue, TS, TSX)

---

## Executive Summary

DentaLemon is a comprehensive dental practice management system built as a modern web application with desktop deployment capabilities. The application serves as a complete solution for dental clinics, handling:

- **Patient Management & EMR** - Complete electronic medical records with dental-specific features
- **Billing & Invoicing** - Transaction processing, SOA generation, payment tracking
- **Queue Management** - Patient flow management with real-time updates
- **Inventory Control** - Stock management, products, suppliers, warehouses
- **Appointment Booking** - Calendar-based scheduling system
- **Diagnostic Integration** - Laboratory and imaging test management
- **HR & Attendance** - Staff management and time tracking

**Key Differentiators:**
- Dental-specific EMR features (dental charts, status tracking)
- Hybrid Vue 3 + React architecture (Better Auth integration)
- Desktop deployment via Tauri
- Real-time queue system with kiosk mode
- Comprehensive billing with PhilHealth/HMO support

---

## Technology Stack

### Core Framework
- **Vue.js 3.5.12** - Composition API exclusively
- **TypeScript 5.6.3** - Non-strict mode
- **Vite 5.4.10** - Build tool and dev server
- **Pinia 2.2.6** - State management (minimal usage, mostly TanStack Query)

### Routing & Navigation
- **Vue Router 4.4.5** - Feature-based modular routing
- Router modules: `00.auth.ts`, `01.home.ts`, `02.registration.ts`, `03.emr.ts`, `05.billing.ts`, etc.

### Data Fetching & State
- **@tanstack/vue-query 5.62.16** - Primary data fetching/caching layer
- **@vueuse/core 11.2.0** - Composition utilities
- Custom composable patterns (54 composables)

### UI Framework
- **@lfh/ui** (workspace package) - Comprehensive component library
- **Tailwind CSS 3.4.14** - Utility-first styling
- **tailwindcss-animate** - Animation utilities
- **lucide-vue-next 0.453.0** - Icon system
- **Sonner** - Toast notifications

### Authentication & Authorization
- **Better Auth 1.3.27** - Modern auth system (cookie-based)
- **@daveyplate/better-auth-ui 3.2.6** - Auth UI components
- **React 19.2.0** + **Veaury 2.6.3** - React integration for auth views
- Custom OTP/2FA implementation

### Desktop & Mobile
- **Tauri 2.8.4** - Desktop application framework
- **vite-plugin-pwa** - Progressive Web App support
- Multi-platform: Windows, macOS, Linux

### Development Tools
- **Vitest 2.1.4** - Unit testing
- **Cypress 13.15.1** - E2E testing
- **vite-plugin-vue-devtools** - Enhanced debugging
- **vite-plugin-vue-mcp** - Model Context Protocol integration

### Backend Integration
- **@lfh/sdk** (workspace package) - Core API SDK
- **@lfh/sdk-vue3** - Vue 3 composables for SDK
- WebSocket support for real-time features
- Cookie-based authentication (no JWT Bearer tokens)

---

## Architecture Overview

### 4-Layer Composables Architecture

DentaLemon uses a sophisticated 4-layer composable architecture for separation of concerns:

#### Layer 1: Query Foundation (`query.ts`)
**Location:** `/src/composables/query.ts`

Core building blocks for all data operations:
- `useServiceItem<T>()` - Single item CRUD operations
- `useServiceItems<T>()` - List/paginated data with search
- `useInvalidateCache()` - Cache management

**Key Features:**
- Automatic retry and error handling
- Built-in toast notifications (configurable)
- Optimistic updates with rollback
- 5-minute default stale time
- Pagination and search support
- Transform hooks: `select`, `project`, `parse`, `parseCreate`, `parseUpdate`

**Example Pattern:**
```typescript
const {
  data,           // Transformed data
  loading,        // Loading state
  handleCreate,   // Create mutation
  handleUpdate,   // Update mutation
  handleDelete,   // Delete mutation
  invalidateCache // Manual cache refresh
} = useServiceItem('service-name', filter, {
  select: v => transformData(v),
  parseCreate: toRawData,
  toastActions: true
});
```

#### Layer 2: Data Transformations (`utils.ts`, `person.ts`, domain-specific)
**Locations:**
- `/src/composables/utils.ts` - Generic transforms
- `/src/composables/person.ts` - Person/patient transforms

**Transformation Functions:**
- `fromRawData()` - Generic mapper for API → UI
- `fromRawPerson()` - Person data normalization
- `toRawPerson()` - Person data serialization
- `fromRawPatient()`, `fromRawInvoice()`, etc. - Domain-specific transforms
- `toDateIso8601()`, `toInt()` - Type converters

**Pattern:**
```typescript
export function fromRawInvoice(data: any) {
  return fromRawData([
    ['id'],
    ['transactionNo'],
    ['createdAt', undefined, toDateIso8601],
    ['customer', undefined, v => fromRawPerson(v)],
    ['summary.amountTotal', 'amountToPay'],
    ['items', undefined, v => v.map(fromRawInvoiceItem)]
  ], data);
}
```

#### Layer 3: Domain Composables (54 files)
**Location:** `/src/composables/[domain].ts`

Domain-specific business logic wrapping Layer 1 queries with Layer 2 transforms:

**Billing Domain:**
- `billing.ts` - Core billing: invoices, customers, credit accounts, payments
- `billing.invoice.workspace.ts` - Invoice workspace operations
- `billing.items.ts` - Line item management
- `billing.promos.ts` - Promotions and discounts
- `billing.soas.ts` - Statement of Accounts
- `billing.soa-transactions.ts` - SOA transaction management
- `billing.config.ts` - Billing configuration

**EMR Domain:**
- `emr.patients.ts` - Patient CRUD, archive, merge operations
- `emr.encounters.ts` - Encounter management with timing analytics
- `emr.records.ts` - Medical records (SOAP, procedures, prescriptions)
- `emr.encounter.workspace.ts` - Encounter workspace state
- `dental.ts` - Dental-specific status and chart management

**Inventory Domain:**
- `inventory.products.ts` - Product/variant management
- `inventory.stocks.ts` - Stock level tracking
- `inventory.transactions.ts` - Stock movements
- `inventory.warehouses.ts` - Warehouse management
- `inventory.suppliers.ts` - Supplier relationships
- `inventory.trackers.ts` - Inventory tracking
- `inventory.stock-configurations.ts` - Stock configurations

**Queue Management:**
- `queueing.ts` - Queue and queue item operations
- `registration.ts` - Patient registration integration

**Other Domains:**
- `bookings.ts` - Appointment scheduling
- `services.ts` - Service catalog
- `organizations.ts` - HMO, government partners, companies
- `facility.ts`, `facility.members.ts` - Facility management
- `attendance.ts`, `hris.ts` - HR operations
- `assets.ts`, `analytics.ts`, `printing.ts` - Utilities

#### Layer 4: Workspace Composables (Complex State Management)
**Examples:**
- `billing.invoice.workspace.ts`
- `emr.encounter.workspace.ts`
- `queueing.ts` (`useQueueWorkspace`)

These manage complex multi-entity state for entire workflows:
- Multiple related queries coordinated
- Complex business logic orchestration
- Real-time updates via polling
- Multi-step operations

**Queue Workspace Example:**
```typescript
export function useQueueWorkspace(queueId, opts) {
  const { data: queue } = useQueue(queueId);
  const { data: qItem } = useQueueItem(selectedQueueItemId);
  const { data: activeItems } = useQueueItems({ status: 'active' });
  const { data: postponedItems } = useQueueItems({ status: 'deferred' });

  // Polling for real-time updates
  useIntervalFn(() => {
    handleRefetchActiveQueueItem();
    handleRefetchPostponedQueueItem();
  }, 1000);

  // Complex operations
  const onQueueTrailCreate = async (data) => {
    // Creates encounter, billing items, queue trail in one operation
  };

  return {
    queue, qItem, activeItems, postponedItems,
    onQueueItemServe, onQueueItemFinish, onQueueTrailCreate
  };
}
```

### State Management Philosophy

**TanStack Query as Primary State:**
- Server state cached and synchronized via Vue Query
- Minimal Pinia usage (only for UI state if needed)
- Composables provide reactive refs from queries

**Cache Invalidation Strategy:**
- Automatic invalidation after mutations
- Manual invalidation via `invalidateCache(queryKey)`
- Cross-service invalidation: `invalidateRootService` option
- 5-minute default stale time, configurable per composable

**Optimistic Updates:**
- Mutations cancel in-flight queries
- Success triggers cache invalidation
- Error handlers with toast notifications

---

## Data Flow Patterns

### Standard CRUD Pattern

```
Component
  ↓ uses composable
Domain Composable (e.g., useInvoices)
  ↓ wraps with transforms
Query Composable (useServiceItems)
  ↓ fetches via SDK
@lfh/sdk
  ↓ HTTP/WebSocket
Backend Service (hapihub)
```

### Transformation Flow

```
Backend Response (raw)
  ↓ fromRawInvoice
UI Data (normalized)
  ↓ Component uses
  ↓ User edits
  ↓ toRawInvoice
Backend Payload (serialized)
  ↓ SDK sends
Backend (saves)
```

### Cache Invalidation Flow

```
User Action (e.g., create invoice)
  ↓ handleCreate mutation
  ↓ onSuccess callback
  ↓ invalidateCache(['billing-invoices'])
  ↓ TanStack Query refetches
  ↓ Component re-renders with fresh data
```

---

## Feature Modules

### 1. Billing Module

**Purpose:** Complete financial transaction management for dental clinics

**Composables:**
- `billing.ts` (493 lines) - Core billing operations
- `billing.invoice.workspace.ts` - Invoice editing workspace
- `billing.items.ts` - Line items, coverages, commissions
- `billing.promos.ts` - Promotional campaigns
- `billing.soas.ts` - Statement of Accounts
- `billing.soa-transactions.ts` - SOA payments/transactions
- `billing.config.ts` - Billing configuration

**Key Features:**
- Transaction/invoice creation and finalization
- Multi-payment methods (cash, card, bank transfer)
- Tax calculation and exemptions
- HMO/PhilHealth coverage integration
- Discount and promo application
- Credit account management
- OR (Official Receipt) number generation
- Void and return transactions
- Statement of Accounts (SOA)
- Sales reports and summaries

**Pages (45 Vue files):**
- `Pos.vue` - Point of Sale interface
- `TransactionWorkspace.vue` - Invoice editing
- `ActiveTransactions.vue` - Current patient transactions
- `Transactions.vue` - Transaction history
- `AccountDetails.vue` - Patient billing account
- `Promos.vue` - Promotion management
- `Discounts.vue` - Discount configuration
- `TaxTypes.vue` - Tax setup
- `SalesSummaryReport.vue`, `DailyCensus.vue` - Reports
- `HmoCoverages.vue`, `GovernmentCoverages.vue` - Insurance setup

**Router:** `/router/05.billing.ts` (14,993 bytes)

**Data Models:**
- Invoice: transaction, items, payments, customer, organization
- Item: service/product ref, quantity, price, tax, discounts, coverages, commissions
- Payment: amount, method, target (invoice/SOA/credit)
- Customer: patient billing profile
- Credit Account: balance tracking
- SOA: aggregated invoice statement

**API Endpoints:**
- `billing-invoices` - Invoice CRUD
- `billing-items` - Line item management
- `billing-payments` - Payment recording
- `billing/customers` - Customer profiles
- `billing/credit-accounts` - Credit management
- `billing/credit-transactions` - Credit movements
- `billing/void-transactions` - Void operations
- `billing/return-transactions` - Returns

### 2. EMR (Electronic Medical Records) Module

**Purpose:** Patient medical information and encounter management

**Composables:**
- `emr.patients.ts` (187 lines) - Patient CRUD, archive, merge
- `emr.encounters.ts` (100+ lines) - Encounter lifecycle, timing analytics
- `emr.records.ts` - Medical record types (SOAP, procedures, prescriptions)
- `emr.encounter.workspace.ts` - Active encounter state management
- `dental.ts` (98 lines) - Dental-specific status and charts

**Dental-Specific Features:**
- Dental status tracking (stages, color coding, abbreviations)
- Dental chart visualization
- Treatment plan management
- Dental procedure ordering

**Key Features:**
- Patient demographics and personal details
- Encounter creation (outpatient, inpatient)
- Medical record types:
  - SOAP notes (Subjective, Objective, Assessment, Plan)
  - Chief complaints
  - Vital signs
  - Medical procedures
  - Prescriptions
  - Laboratory orders
  - Imaging orders
  - Dental procedures
- Patient merge (duplicate resolution)
- Patient archive/restore
- QR code generation for patients
- Patient account creation
- Encounter timing analytics
- Preceding encounter linking

**Pages (30 Vue files):**
- `Patients.vue` - Patient list
- `ArchivedPatients.vue` - Archived patients
- `Encounters.vue` - Encounter list
- `ActiveEncounters.vue` - Current active encounters
- `WrapupEncounters.vue` - Encounters pending wrap-up
- `PatientEncounters.vue` - Patient encounter history
- `EncounterCreateWizard.vue` - New encounter wizard
- `EncounterRecords.vue` - Medical records view
- `EncounterRecordsSOAP.vue` - SOAP note interface
- `EncounterRecordsDental.vue` - Dental chart interface
- `EncounterRecordsProcedures.vue` - Procedure ordering
- `EncounterRecordsDiagnostic.vue` - Lab/imaging orders
- `EncounterRecordsPME.vue` - Pre-employment medical exam
- `DentalStatusesSetup.vue` - Dental status configuration
- `Medicines.vue` - Medicine catalog
- `FormTemplates.vue` - Custom form templates
- `PatientCentricSidebar.vue` - Patient-focused navigation

**Router:** `/router/03.emr.ts` (8,825 bytes)

**Data Models:**
- Patient: extends Person with account, memberships
- Encounter: type, status, patient, facility, records
- Medical Record: type-specific data, provider, timestamps
- Dental Status: stages, category, suggested next steps

**API Endpoints:**
- `personal-details` - Patient personal info
- `medical-patients` - Patient medical records
- `encounters` - Encounter management
- `medical-records` - Record CRUD
- `fixtures` (type: 'dental-status') - Dental configurations

### 3. Inventory Module

**Purpose:** Product and stock management

**Composables:**
- `inventory.products.ts` (195 lines) - Product/variant management
- `inventory.stocks.ts` - Stock levels per stockroom
- `inventory.transactions.ts` - Stock movements
- `inventory.warehouses.ts` - Warehouse/stockroom setup
- `inventory.suppliers.ts` - Supplier management
- `inventory.trackers.ts` - Inventory tracking
- `inventory.stock-configurations.ts` - Stock rules

**Key Features:**
- Product variants (SKU-based)
- Multi-warehouse support
- Stock room organization
- Stock movements: in, out, transfer, adjust
- Supplier management
- Reorder level alerts
- Expiration tracking
- Medicine-specific fields (DIN, generic name, strength)
- Barcode support
- Initial stock setup
- Cost and pricing per variant

**Pages (20 Vue files):**
- `Products.vue` - Product catalog
- `Stocks.vue` - Stock levels
- `Transactions.vue` - Stock movement history
- `Warehouses.vue` - Warehouse setup
- `Suppliers.vue` - Supplier management
- Various configuration pages

**Router:** `/router/10.inventory.ts` (6,275 bytes)

**Data Models:**
- Product Variant: SKU, name, pricing, metadata
- Stock: variant, stockroom, quantity, warehouse
- Transaction: type, variant, quantity, source, destination
- Warehouse: organization, stockrooms
- Supplier: name, contact, products

**API Endpoints:**
- `inventory-variants` - Product variants
- `inventory-stocks` - Stock levels
- `inventory-transactions` - Movements
- `inventory-warehouses` - Warehouse management
- `inventory-suppliers` - Supplier CRUD

### 4. Queue Management Module

**Purpose:** Patient flow and queue management with real-time updates

**Composables:**
- `queueing.ts` (1,053 lines) - Comprehensive queue operations

**Key Features:**
- Real-time queue monitoring (1-second polling)
- Queue item statuses: pending, started, finished, deferred (postponed)
- Queue operations:
  - Serve (start service)
  - Postpone (defer)
  - Requeue (from postponed)
  - Cancel
  - Move up/down in queue
  - Finish
- Queue trail creation (multi-queue workflow)
- Auto-resource creation (encounters, billing items, medical records)
- Service-to-perform tracking
- Loading state management (prevents double-clicks)
- Subject selection (patient lookup or create)
- Metadata storage (patient info for kiosk mode)

**Workspace Pattern:**
```typescript
useQueueWorkspace(queueId) returns:
  - queue: Current queue details
  - qItem: Selected queue item
  - qItemsActivePaginated: Active queue items
  - qItemsPostponedPaginated: Postponed items
  - queueConfig: Require defer/cancel reasons
  - Operations: serve, cancel, postpone, requeue, moveUp, moveDown, finish
  - Trail creation: Complex multi-queue workflow builder
```

**Queue Trail Logic:**
- Creates encounter if not exists
- Builds queue items based on service types
- Creates medical records (chief complaint, orders)
- Creates billing items linked to encounter
- Auto-creates resources in correct order
- Supports consultation, procedure, lab, imaging, PME

**Pages (9 Vue files):**
- Queueing workspace pages
- Kiosk mode for patient self-service

**Router:** `/router/15.queueing.ts` (1,838 bytes)

**Layouts:**
- `QueueBoard.vue` - Display board for waiting areas
- `QueueingKiosk.vue` - Self-service kiosk

**Data Models:**
- Queue: name, type, organization, providers/writers
- QueueItem: queue, subject, status, order, weight, trail, servicesToPerform, metadata

**API Endpoints:**
- `queues` - Queue configuration
- `queue-items` - Queue item management

### 5. Booking System

**Purpose:** Appointment scheduling and calendar management

**Composables:**
- `bookings.ts` - Appointment operations

**Key Features:**
- Calendar integration (Cal.com)
- Appointment CRUD
- Provider availability
- Publishing entries for public booking

**Pages (7 Vue files):**
- Booking calendar and management

**Router:** `/router/04.booking.ts` (1,117 bytes)

### 6. Registration Module

**Purpose:** Patient registration and onboarding

**Pages (22 Vue files):**
- Various registration workflows
- Patient intake forms

**Router:** `/router/02.registration.ts` (4,514 bytes)

### 7. HR & Attendance

**Composables:**
- `attendance.ts` - Time tracking
- `hris.ts` - HR operations

**Pages (5 Vue files):**
- Attendance tracking
- Employee management

**Router:** `/router/12.hr.ts` (1,314 bytes)

### 8. Facility Management

**Composables:**
- `facility.ts` - Facility configuration
- `facility.members.ts` - Staff and provider management

**Pages (10 Vue files):**
- Facility settings
- Member management

**Router:** `/router/14.facility.ts` (512 bytes)

### 9. Authentication & Authorization

**Implementation:** Hybrid Vue + React via Veaury

**React Components:**
- `/src/react_app/AuthView.tsx` - Main auth routing
- `/src/react_app/pages/` - Auth pages (SignIn, SignUp, etc.)
- `/src/react_app/services/auth.ts` - Better Auth client

**Vue Integration:**
- `/src/composables/auth.ts` - Auth helpers
  - `useAuthConfirmation()` - Confirmation dialogs with auth
  - `useOtpAuth()` - OTP/2FA authentication flow

**Better Auth Features:**
- Cookie-based sessions (no JWT tokens)
- Email/password authentication
- Magic link support (email verification)
- TOTP 2FA (Google Authenticator)
- Passkey support
- Generic OAuth
- Email OTP
- API key authentication

**Auth Flow:**
1. User navigates to `/auth/sign-in`
2. React component renders (via Veaury)
3. Better Auth handles authentication
4. Session cookie set automatically
5. SDK reads session for user data
6. Vue router redirects to app

**Magic Link Flow:**
```typescript
router.beforeEach(async (to, from, next) => {
  const magicLinkToken = to.query.magicLinkToken;
  if (!magicLinkToken) return next();

  // Verify token via Better Auth
  await authClient.magicLink.verify({ query: { token } });

  // Clean URL and proceed
  next({ ...to, query: { ...cleanQuery }, replace: true });
});
```

**2FA Flow:**
```typescript
// Initial sign-in
const { data, error } = await authClient.signIn.email({ email, password });

// If 2FA required
if (data?.twoFactorRedirect) {
  const code = await prompt('Enter 6-digit code');
  await authClient.twoFactor.verifyTotp({ code });
}
```

---

## Composables Reference

### Complete List (54 composables)

**Analytics & Tracking:**
- `analytics.ts` - Analytics events
- `app.ts` - App metadata and configuration
- `password-strength.ts` - Password validation

**Authentication:**
- `auth.ts` - Auth helpers, OTP, confirmations
- `actioncodes.ts` - Action code verification
- `myaccounts.ts` - Account management

**Assets & Resources:**
- `assets.ts` - Asset URL helpers
- `printing.ts` - Print utilities

**Billing (8 files):**
- `billing.ts` - Core billing (invoices, customers, payments)
- `billing.config.ts` - Configuration
- `billing.invoice.workspace.ts` - Invoice workspace
- `billing.items.ts` - Line items
- `billing.promos.ts` - Promotions
- `billing.soas.ts` - Statement of Accounts
- `billing.soa-transactions.ts` - SOA transactions

**EMR (5 files):**
- `emr.ts` - EMR utilities
- `emr.patients.ts` - Patient management
- `emr.encounters.ts` - Encounters
- `emr.records.ts` - Medical records
- `emr.encounter.workspace.ts` - Encounter workspace
- `dental.ts` - Dental-specific

**Inventory (7 files):**
- `inventory.ts` - Inventory utilities
- `inventory.products.ts` - Products/variants
- `inventory.stocks.ts` - Stock levels
- `inventory.transactions.ts` - Movements
- `inventory.warehouses.ts` - Warehouses
- `inventory.suppliers.ts` - Suppliers
- `inventory.trackers.ts` - Tracking
- `inventory.stock-configurations.ts` - Stock config

**Queue & Registration:**
- `queueing.ts` - Queue management
- `registration.ts` - Patient registration

**Scheduling:**
- `bookings.ts` - Appointments
- `telehealth.ts` - Telehealth integration

**Organization & Facility:**
- `organizations.ts` - HMO, government, partners
- `facility.ts` - Facility management
- `facility.members.ts` - Staff/providers

**Services & Configuration:**
- `services.ts` - Service catalog
- `fixtures.ts` - Fixture data
- `forms.ts` - Form utilities
- `icd.ts` - ICD-10 diagnosis codes

**HR & Attendance:**
- `attendance.ts` - Time tracking
- `hris.ts` - HR operations
- `counters.ts` - Counter management

**Utilities & Infrastructure:**
- `query.ts` - TanStack Query wrappers
- `utils.ts` - Data transformations
- `person.ts` - Person data handling
- `pxcentric.ts` - Patient-centric features
- `email.ts` - Email operations
- `syncbase.ts` - Sync operations
- `onboarding.ts` - Onboarding flows
- `licenses.ts` - License management
- `subscription.ts`, `subscription.packages.ts` - Subscription management

---

## API Endpoints Used

### Core Services

**Authentication:**
- `POST /auth/sign-in` - Email/password login
- `POST /auth/sign-up` - User registration
- `POST /auth/sign-out` - Logout
- `POST /auth/magic-link/verify` - Magic link verification
- `POST /auth/two-factor/verify-totp` - TOTP verification
- `GET /auth/session` - Get current session

**Accounts & Users:**
- `GET /accounts/:id` - Get account details
- `POST /accounts` - Create account
- `PATCH /accounts/:id` - Update account

**Patients:**
- `GET /personal-details` - List patients (with filters)
- `GET /personal-details/:id` - Get patient
- `POST /medical-patients` - Create patient
- `PATCH /personal-details/:id` - Update patient
- `GET /medical-patients/:id?$generateQRCode=true` - Generate patient QR

**Encounters:**
- `GET /encounters` - List encounters
- `GET /encounters/:id` - Get encounter
- `POST /encounters` - Create encounter
- `PATCH /encounters/:id` - Update encounter

**Medical Records:**
- `GET /medical-records` - List records
- `POST /medical-records` - Create record
- `PATCH /medical-records/:id` - Update record
- `DELETE /medical-records/:id` - Delete record

**Billing:**
- `GET /billing-invoices` - List invoices
- `GET /billing-invoices/:id` - Get invoice
- `POST /billing-invoices` - Create invoice
- `PATCH /billing-invoices/:id` - Update invoice
- `GET /billing-items` - List items
- `POST /billing-items` - Create item
- `PATCH /billing-items/:id` - Update item
- `DELETE /billing-items/:id` - Delete item
- `GET /billing-payments` - List payments
- `POST /billing-payments` - Create payment
- `DELETE /billing-payments/:id` - Delete payment
- `GET /billing/customers` - Get customer profile
- `GET /billing/credit-accounts` - Get credit account
- `POST /billing/credit-transactions` - Record credit transaction
- `POST /billing/void-transactions` - Void items
- `POST /billing/return-transactions` - Return items

**Inventory:**
- `GET /inventory-variants` - List products
- `POST /inventory-variants` - Create product
- `PATCH /inventory-variants/:id` - Update product
- `GET /inventory-stocks` - List stocks
- `POST /inventory-stocks` - Create stock
- `GET /inventory-transactions` - List transactions
- `POST /inventory-transactions` - Create transaction
- `GET /inventory-warehouses` - List warehouses
- `GET /inventory-suppliers` - List suppliers

**Queue Management:**
- `GET /queues` - List queues
- `GET /queues/:id` - Get queue
- `GET /queue-items` - List queue items
- `POST /queue-items` - Create queue item
- `PATCH /queue-items/:id` - Update queue item
- `DELETE /queue-items/:id` - Delete queue item

**Organizations:**
- `GET /organizations/:id` - Get organization
- `PATCH /organizations/:id` - Update organization

**Fixtures:**
- `GET /fixtures?type=dental-status` - Get dental statuses
- `POST /fixtures` - Create fixture
- `PATCH /fixtures/:id` - Update fixture

**Services:**
- `GET /services` - List services (clinical, diagnostic)

---

## Component Inventory

### From @lfh/ui Package

The app heavily relies on the shared UI package (`@lfh/ui`):

**Layout Components:**
- `Page` - Standard page layout
- `Dashboard` - Dashboard layout with sidebar
- `Settings` - Settings page layout
- `EncounterWorkspace` - Encounter editing layout
- `QueueBoard` - Queue display layout
- `QueueingKiosk` - Kiosk layout

**Data Components:**
- `DataTable` - Paginated table with search/filter
- `AutoForm` - Form generation from schema
- `Toast` - Notification system
- `Alert` / `prompt()` - Dialog system

**Billing Components:**
- `PatientAccountLayout` - Account summary wrapper
- `PatientAccountSummary` - Credit/balance display
- Invoice-related components
- Payment forms

**EMR Components:**
- SOAP note editor
- Dental chart visualization
- Vital signs entry
- Prescription forms
- Procedure ordering

**Queue Components:**
- Queue item cards
- Queue actions (serve, postpone, cancel)
- Subject selector

**Form Components:**
- AutoForm with field configs
- Input components
- Select/combobox with async options

**Utility Components:**
- `Badge`, `Button`, `Card`, `Dialog`, `Tabs`
- Icons (lucide-vue-next)
- Date pickers
- Barcode generators

### Local Components (in `/src/components/`)

Minimal local components - most UI is from `@lfh/ui`:
- App-specific wrappers
- Custom layouts if needed

---

## Routing Structure

### Router Architecture

**Auto-loading System:**
```typescript
// /src/router/index.ts
const routes: RouteRecordRaw[] = [];

// Auto-load all route modules
const bootfns = import.meta.glob<{ default: RouteRecordRaw[] }>([
  './*.ts',
  '!./index.ts'
], { eager: true });

for (const [, routesconf] of Object.entries(bootfns)) {
  routes.push(...routesconf.default);
}
```

### Route Modules (Numbered Priority)

**00. Foundational:**
- `00.auth.ts` (366 bytes) - Auth routes
- `00.licenses.ts` (415 bytes) - License management
- `00.onboarding.ts` (808 bytes) - Multi-step onboarding

**01-10. Core Features:**
- `01.home.ts` (910 bytes) - Dashboard/home
- `02.registration.ts` (4,514 bytes) - Patient registration
- `03.emr.ts` (8,825 bytes) - EMR and encounters
- `04.booking.ts` (1,117 bytes) - Appointments
- `05.billing.ts` (14,993 bytes) - Billing and transactions

**10-20. Supporting Modules:**
- `10.inventory.ts` (6,275 bytes) - Inventory management
- `12.hr.ts` (1,314 bytes) - HR and attendance
- `14.facility.ts` (512 bytes) - Facility settings
- `15.queueing.ts` (1,838 bytes) - Queue management
- `17.syncbase.ts` (489 bytes) - Sync operations

**Settings Routes:**
- `settings.01.myaccounts.ts` - Account settings
- `settings.02.facility.ts` - Facility configuration
- `settings.03.booking.ts` - Booking settings
- `settings.03.emails.ts` - Email templates
- `settings.04.registration.ts` - Registration config
- `settings.05.emr.ts` - EMR configuration
- `settings.08.services.ts` - Service catalog
- `settings.09.billing.ts` - Billing settings
- `settings.10.inventory.ts` - Inventory config
- `settings.12.agreements.ts` - Agreements/consent forms

**99. Utility:**
- `99.pinned.ts` (626 bytes) - Pinned/favorite routes

### Route Patterns

**Standard Pattern:**
```typescript
export default [
  {
    path: '/billing/transactions/:id',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Transaction',
      description: 'View and edit transaction',
      nav: {
        breadcrumbs: ['Modules', 'Billing']
      }
    },
    children: [
      {
        path: '',
        name: 'billing-transaction-workspace',
        component: () => import('#/pages/billing/TransactionWorkspace.vue'),
        props: r => ({ transactionId: r.params.id })
      }
    ]
  }
]
```

**Meta Properties:**
- `requiresAuth: true` - Requires authenticated user
- `requiresActiveOrganization: true` - Requires active org context
- `title` - Page title
- `description` - Page description
- `nav.breadcrumbs` - Breadcrumb trail

---

## Development Patterns

### 1. Composable Usage Pattern

**Single Item:**
```typescript
// In component
const patientId = ref('123');
const { data: patient, loading, handleUpdate } = usePatient(patientId);

// Update patient
await handleUpdate({
  name: { firstName: 'John', lastName: 'Doe' }
});
```

**List with Pagination:**
```typescript
const search = ref('');
const filters = ref({ status: 'active' });
const pagination = ref({ page: 1, pageSize: 10 });

const {
  data: invoicesPaginated,
  loading,
  handleCreate
} = useInvoices(filters, { search, pagination });

// Access paginated data
const invoices = computed(() => invoicesPaginated.value?.data || []);
const total = computed(() => invoicesPaginated.value?.total || 0);
```

### 2. Workspace Pattern

For complex multi-entity state:

```typescript
// Queue workspace example
const queueId = ref('queue-123');
const workspace = useQueueWorkspace(queueId, {
  pollingInterval: 1000 // Real-time updates
});

// Access coordinated state
const {
  queue,
  qItem,
  qItemsActivePaginated,
  onQueueItemServe,
  onQueueTrailCreate
} = workspace;

// Perform complex operation
await onQueueTrailCreate({
  pendingPayment: true,
  items: [/* queue items */]
});
```

### 3. Transform Pattern

**Define transformations:**
```typescript
// Read transform
export function fromRawPatient(data: any) {
  const obj = fromRawPerson(data); // Extend base transform
  if (data?.account) {
    obj.account = fromRawData([
      ['id', 'uid'],
      ['email']
    ], data.account);
  }
  return obj;
}

// Write transform
export function toRawPatient(data: any) {
  const personalDetails = toRawPerson(data);
  return { personalDetails };
}
```

**Use in composable:**
```typescript
export function usePatient(filter, opts) {
  opts.select = data => fromRawPatient(data);
  opts.parseCreate = data => toRawPatient(data);
  opts.parseUpdate = data => {
    const raw = toRawPatient(data);
    delete raw.personalDetails.id; // Remove read-only fields
    return raw;
  };

  return useServiceItem('personal-details', filter, opts);
}
```

### 4. Option Loader Pattern

For async select/combobox:

```typescript
import { toFieldConfigOptions } from '#/composables/utils';

const patientsDataset = usePatients({}, {
  pagination: { pageSize: 20 }
});

const patientsOptions = toFieldConfigOptions(patientsDataset, {
  select: p => ({
    value: p.id,
    label: p.name?.fullName,
    sublabel: p.contact?.email
  })
});

// Use in AutoForm or Select
<AutoForm
  :fieldConfig="{
    patient: {
      type: 'autocomplete',
      options: patientsOptions
    }
  }"
/>
```

The `toFieldConfigOptions` helper:
- Returns async function for loading options
- Handles search string updates
- Prevents race conditions
- Waits for query success
- Returns formatted options

### 5. Cache Management Pattern

**Automatic invalidation:**
```typescript
const { handleCreate } = useInvoices(filter, {
  invalidateRootService: true, // Also invalidate ['billing-invoices']
  onCreated: async (data, { invalidateCache }) => {
    // Custom invalidation after create
    await invalidateCache(['billing-items']);
    await invalidateCache(['encounters']);
  }
});
```

**Manual invalidation:**
```typescript
import { useInvalidateCache } from '#/composables/query';

const invalidateCache = useInvalidateCache();

// Invalidate specific query
await invalidateCache(['billing-invoices']);

// Invalidate all related queries
await invalidateCache(['billing-invoices']);
await invalidateCache(['billing-items']);
await invalidateCache(['encounters']);
```

### 6. Error Handling Pattern

**Built-in toast notifications:**
```typescript
const { handleCreate } = useInvoices(filter, {
  toastCreateSuccess: 'Invoice created successfully',
  toastCreateError: 'Failed to create invoice',
  toastUpdateSuccess: true, // Uses default message
  toastDeleteError: 'Cannot delete invoice'
});
```

**Custom error handling:**
```typescript
try {
  await handleCreate(invoiceData);
} catch (error) {
  console.error('Failed to create invoice', error);
  // Custom error UI
  toast.error(`Error: ${error.message}`);
}
```

**Graceful 404 handling:**
```typescript
// In query.ts - handles missing items gracefully
onError: (error) => {
  if (error?.status === 404 || error?.message?.includes('not found')) {
    console.warn('Item not found, treating as successful deletion');
    invalidateCache();
    return; // Don't show error toast
  }
  if (opts?.toastDeleteError) toast.error(opts.toastDeleteError);
}
```

### 7. Real-time Update Pattern

**Polling pattern:**
```typescript
import { useIntervalFn } from '@vueuse/core';

const {
  data: activeItems,
  handleRefetch
} = useQueueItems({ status: 'active' });

// Poll every second
useIntervalFn(() => {
  handleRefetch();
}, 1000);
```

**Alternative: WebSocket (via SDK):**
```typescript
// SDK configured with enableWs: true
const sdk = useSdk();

// WebSocket events handled automatically by SDK
// Cache invalidation triggered by server events
```

### 8. Loading State Pattern

**Prevent double-clicks:**
```typescript
const loadingStates = ref(new Set<string>());

const isActionLoading = (itemId: string, action: string) => {
  return loadingStates.value.has(`${itemId}-${action}`);
};

const setActionLoading = (itemId: string, action: string, loading: boolean) => {
  const key = `${itemId}-${action}`;
  if (loading) loadingStates.value.add(key);
  else loadingStates.value.delete(key);
};

const onQueueItemServe = async (item) => {
  if (isActionLoading(item.id, 'serve')) return; // Prevent duplicate

  try {
    setActionLoading(item.id, 'serve', true);
    await handleUpdateActiveQueueItem(item, { start: true });
    toast.success('Patient is now being served');
  } catch (error) {
    toast.error(`Failed to serve: ${error.message}`);
  } finally {
    setActionLoading(item.id, 'serve', false);
  }
};
```

### 9. Organization Context Pattern

**Auto-filter by active organization:**
```typescript
import { useActiveOrganization } from '@lfh/sdk/organizations';

export function useInvoices(filter, opts) {
  const activeOrganization = useActiveOrganization();

  const internalFilter = computed(() => ({
    ...get(filter),
    facility: activeOrganization.value?.id, // Auto-scope to org
    $sort: { createdAt: -1 }
  }));

  return useServiceItems('billing-invoices', internalFilter, opts);
}
```

### 10. Code Organization Principles

**File Naming:**
- `[domain].ts` - Core domain composable
- `[domain].[sub-domain].ts` - Sub-domain composable
- `[domain].[feature].workspace.ts` - Workspace composable

**Import Aliases:**
- `#/` - App source root (`/src`)
- `@lfh/ui` - UI package
- `@lfh/sdk` - SDK package

**Composable Structure:**
```typescript
// 1. Imports
import type { MaybeRef } from 'vue';
import { useServiceItem } from '#/composables/query';
import { fromRawData } from '#/composables/utils';

// 2. Transform functions
export function fromRawEntity(data: any) { /* ... */ }
export function toRawEntity(data: any) { /* ... */ }

// 3. Main composable
export function useEntity(filter?: MaybeRef, opts?: any) {
  // Setup options with defaults
  opts = Object.assign({
    select: v => v,
    parseCreate: v => v
  }, opts);

  // Configure transforms
  opts.select = data => fromRawEntity(data);
  opts.parseCreate = data => toRawEntity(data);

  // Use base composable
  const ds = useServiceItem('entities', filter, opts);

  // Add custom methods
  ds.customMethod = async () => { /* ... */ };

  return ds;
}

// 4. Related composables
export function useEntities(filter, opts) { /* ... */ }
```

---

## Testing

### Unit Tests (Vitest)

**Test Files:**
- `/src/composables/__tests__/` - Composable tests
  - `diagnostics.orders.test.ts`
  - `diagnostics.pme.test.ts`
  - `diagnostics.whitelist.*.test.ts`
  - `password-strength.test.ts`
- `/src/composables/__tests__/__mocks__/` - Mock data
  - `healthcare-data.ts`

**Running Tests:**
```bash
nx test dentalemon                    # All tests
nx test dentalemon -- path/to/test    # Specific test
nx test dentalemon -- --watch         # Watch mode
nx test dentalemon -- --coverage      # With coverage
```

**Test Patterns:**
```typescript
import { describe, it, expect, vi } from 'vitest';
import { usePasswordStrength } from '../password-strength';

describe('usePasswordStrength', () => {
  it('should validate strong password', () => {
    const { checkStrength } = usePasswordStrength();
    const result = checkStrength('MyP@ssw0rd!');
    expect(result.score).toBeGreaterThan(3);
  });
});
```

### E2E Tests (Cypress)

**Running E2E:**
```bash
nx e2e dentalemon              # Headless
nx test:e2e:dev dentalemon     # Interactive mode
```

**Test Organization:**
- `/cypress/` - Cypress configuration and tests

---

## Environment Configuration

### Environment Variables

**Build-time (Vite):**
```bash
# App Meta
VITE_APP_NAME=DentaLemon
VITE_APP_VERSION=10.0.0

# API Configuration
VITE_API_URL=/api                    # Dev: proxy, Prod: absolute URL
API_URL=https://api.dentalemon.com   # Original API URL for proxy

# Cal.com Integration
VITE_CALCOM_ORIGIN_URL=https://cal.dentalemon.com

# Support
VITE_APP_INTERCOM_APP_ID=your_intercom_app_id

# Links
VITE_APP_LINK_PRIVACY_POLICY=https://dentalemon.com/privacy-policy
VITE_APP_LINK_TERMS_OF_USE=https://dentalemon.com/terms
VITE_APP_LINK_MY_ACCOUNTS=https://accounts.dentalemon.com
VITE_APP_LINK_FEEDBACK_URL=https://forms.gle/aSte8bpNrbSALJSWA

# Tauri
TAURI_PLATFORM=windows|macos|linux
TAURI_DEBUG=true|false
```

**Runtime Configuration:**
```typescript
// Fetched from /runtime-config.json with 2-second timeout
interface RuntimeConfig {
  api_url?: string;
}

// Used in boot/01.sdk.ts for dynamic API URL
const runtimeConfig = await fetchRuntimeConfig(2000);
const finalApiUrl = runtimeConfig.api_url || fallbackApiUrl;
```

### Development Proxy

**vite.config.ts:**
```typescript
server: {
  proxy: isDev ? {
    '/api': {
      target: originalApiUrl,      // https://api.dentalemon.com
      changeOrigin: true,
      secure: true,
      cookieDomainRewrite: 'localhost',
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  } : undefined,
}
```

This allows:
- Dev: `fetch('/api/patients')` → proxied to `https://api.dentalemon.com/patients`
- Prod: `fetch('https://api.dentalemon.com/patients')` → direct

---

## Build & Deployment

### Build Targets

**Web Application:**
```bash
pnpm build                    # Production build
pnpm preview                  # Preview production build
```

**Desktop Application:**
```bash
nx run dentalemon:build-desktop       # Build Tauri app
nx run dentalemon:tauri:dev           # Dev mode
nx run dentalemon:tauri:build         # Production build
```

**Docker:**
```bash
./build-docker.sh             # Docker build script
```

### Build Configuration

**Output:**
- `dist/` - Web build artifacts
- Desktop builds: Platform-specific installers

**Code Splitting:**
```typescript
// vite.config.ts
rollupOptions: {
  output: {
    manualChunks: {
      vendor: ['vue', 'vue-router', 'pinia'],
      'vue-query': ['@tanstack/vue-query'],
      react: ['react', 'react-dom'],
      'better-auth': ['better-auth', '@daveyplate/better-auth-ui'],
      utils: ['lodash-es', '@vueuse/core'],
      icons: ['lucide-vue-next'],
    },
  },
}
```

**Bundle Analysis:**
- Chunk size warning limit: 1000kb
- Source maps in debug mode
- Minification: esbuild (production)

### Deployment Targets

**Web:**
- Static hosting (nginx, CDN)
- Docker container
- Progressive Web App (PWA) support

**Desktop:**
- Windows: MSI installer
- macOS: DMG, app bundle
- Linux: AppImage, deb, rpm

**Platform Detection:**
```typescript
// Tauri-specific code
if (import.meta.env.TAURI_PLATFORM) {
  // Desktop-specific logic
}
```

---

## Healthcare Domain Context

### Medical Terminology

**EMR Terms:**
- **SOAP** - Subjective, Objective, Assessment, Plan (medical note format)
- **Chief Complaint** - Primary reason for visit
- **Vital Signs** - Temperature, blood pressure, pulse, etc.
- **Dx** - Diagnosis
- **Rx** - Prescription

**Dental Terms:**
- **Dental Status** - Tooth condition (cavity, restoration, extraction, etc.)
- **Dental Chart** - Visual representation of teeth
- **Treatment Plan** - Planned dental procedures

**Billing Terms:**
- **OR Number** - Official Receipt number
- **SOA** - Statement of Accounts
- **PhilHealth** - Philippine national health insurance
- **HMO** - Health Maintenance Organization
- **Coverage** - Insurance coverage amount/percentage
- **Deduction** - Insurance-covered amount
- **Taxable Sales** - Sales subject to tax

**Clinical Terms:**
- **ICD-10** - International Classification of Diseases (10th revision)
- **CPT** - Current Procedural Terminology (procedure codes)
- **DIN** - Drug Identification Number
- **Generic Name** - Non-brand medicine name

### Regulatory Compliance

**Philippine Healthcare:**
- PhilHealth claims and reporting
- BIR (Bureau of Internal Revenue) accreditation
- Official Receipt (OR) numbering

**Data Privacy:**
- HIPAA-like considerations
- Patient consent forms
- Audit trails for medical data access

**Clinical Standards:**
- HL7 compatibility (via backend)
- FHIR support (via backend)
- Medical coding (ICD-10)

### Workflow Considerations

**Patient Journey:**
1. Registration (demographics, insurance)
2. Queue (waiting room → service areas)
3. Clinical Service (examination, procedures)
4. Billing (invoice, payment)
5. Follow-up (next appointment)

**Critical Paths:**
- **Emergency** - Bypass queue, immediate service
- **Walk-in** - Registration → Queue → Service → Billing
- **Scheduled** - Appointment → Check-in → Service → Billing

**Data Sensitivity:**
- Medical records: High sensitivity (SOAP notes, diagnoses)
- Billing data: Medium sensitivity (financial info)
- Demographics: Low sensitivity (name, contact)

---

## Future Development Notes

### Planned Features

Based on TODO comments in implementations:
- Advanced payment tracking (totalAdvances)
- Member ID queue enrollment (pending discussion)
- Credit transaction history view
- Diagnostic test whitelisting (15% complete)

### Known Patterns

**Better Auth Integration:**
- All auth flows use React components via Veaury
- Session-based, cookie authentication
- No JWT Bearer tokens in headers

**Real-time Updates:**
- Polling-based for queue system (1-second interval)
- WebSocket support available via SDK (enableWs: true)
- TanStack Query handles cache synchronization

**Multi-tenancy:**
- Organization scoping via `facility` field
- Active organization from SDK context
- Parent organization for warehouses/main facility

**Audit Trails:**
- `createdBy`, `createdAt` on most entities
- Status transitions tracked
- Medical record access logging

### Development Workflow

**Adding a New Feature:**
1. Define data transforms (`fromRaw*`, `toRaw*`)
2. Create domain composable using `useServiceItem/Items`
3. Add router module (`##.feature-name.ts`)
4. Create page components
5. Use `@lfh/ui` components where possible
6. Add tests if complex logic

**Creating a Workspace:**
1. Identify multiple related queries
2. Create `*.workspace.ts` composable
3. Coordinate queries with `computed()` filters
4. Implement polling if real-time needed
5. Add loading state management
6. Provide operation methods (on* handlers)

**Extending Composables:**
```typescript
export function useInvoice(filter, opts) {
  const ds = useServiceItem('billing-invoices', filter, opts);

  // Add custom methods
  ds.handleItemCreate = async (data) => { /* ... */ };
  ds.handlePaymentCreate = async (data) => { /* ... */ };

  return ds;
}
```

---

## File Structure Summary

```
/apps/dentalemon/
├── src/
│   ├── composables/           # 54 composable files
│   │   ├── query.ts          # Base query composables
│   │   ├── utils.ts          # Transform utilities
│   │   ├── billing.*.ts      # Billing domain (8 files)
│   │   ├── emr.*.ts          # EMR domain (5 files)
│   │   ├── inventory.*.ts    # Inventory domain (7 files)
│   │   ├── queueing.ts       # Queue management
│   │   └── ...               # Other domains
│   ├── pages/                # 149 Vue page components
│   │   ├── billing/          # 45 pages
│   │   ├── emr/              # 30 pages
│   │   ├── inventory/        # 20 pages
│   │   ├── queueing/         # 9 pages
│   │   ├── registration/     # 22 pages
│   │   ├── booking/          # 7 pages
│   │   ├── hr/               # 5 pages
│   │   ├── facility/         # 10 pages
│   │   └── home/             # 5 pages
│   ├── router/               # 27 route module files
│   │   ├── 00.auth.ts
│   │   ├── 01.home.ts
│   │   ├── 02.registration.ts
│   │   ├── 03.emr.ts         # 8,825 bytes
│   │   ├── 05.billing.ts     # 14,993 bytes (largest)
│   │   ├── 10.inventory.ts
│   │   └── settings.*.ts     # 9 settings modules
│   ├── layouts/              # 7 layout components
│   │   ├── Dashboard.vue
│   │   ├── EncounterWorkspace.vue
│   │   ├── QueueBoard.vue
│   │   └── ...
│   ├── boot/                 # 8 boot files
│   │   ├── 01.sdk.ts         # SDK + Better Auth init
│   │   ├── 02.ui.ts          # UI setup + route guards
│   │   └── ...
│   ├── react_app/            # React components (Better Auth)
│   │   ├── AuthView.tsx
│   │   ├── pages/
│   │   └── services/auth.ts
│   ├── components/           # Local components (minimal)
│   ├── utils/                # Utilities
│   ├── types/                # TypeScript types
│   ├── styles/               # Global styles
│   ├── App.vue               # Root component
│   └── main.ts               # App entry point
├── cypress/                  # E2E tests
├── docs/                     # Documentation
│   └── implementations.md    # Implementation notes
├── package.json              # Dependencies
├── project.json              # Nx configuration
├── vite.config.ts            # Vite configuration
├── tsconfig.json             # TypeScript config
└── README.md                 # Basic readme
```

---

## Conclusion

DentaLemon is a mature, well-architected dental practice management system built on modern web technologies. Its 4-layer composable architecture provides excellent separation of concerns, making it maintainable and extensible. The hybrid Vue 3 + React approach for authentication demonstrates pragmatic technology choices, while the comprehensive use of TanStack Query for state management eliminates much of the complexity typically associated with client-side caching.

**Key Strengths:**
1. **Composable Architecture** - Clean separation, reusable patterns
2. **Comprehensive Feature Set** - Complete dental clinic solution
3. **Modern Stack** - Vue 3 Composition API, TanStack Query, Better Auth
4. **Cross-platform** - Web, desktop (Tauri), PWA
5. **Real-time Capable** - Polling and WebSocket support
6. **Healthcare-focused** - Domain-specific features and compliance

**For AI-Assisted Development:**
- Follow established composable patterns
- Leverage `@lfh/ui` components extensively
- Use transformation functions for data mapping
- Maintain separation of concerns across 4 layers
- Add tests for complex business logic
- Document implementations in `docs/implementations.md`

This document should serve as a comprehensive reference for onboarding developers (human or AI) to the DentaLemon codebase.
