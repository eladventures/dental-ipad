# Router Patterns Guide

## Overview
This document describes the routing patterns used in the MyCure application and serves as a guide for creating new routes. The router system uses Vue Router with a modular, auto-loading architecture that organizes routes by healthcare domain.

## Current Implementation

### Auto-Loading Architecture
Routes are automatically loaded from module files using Vite's glob imports:
- All `*.ts` files in the router directory (except `index.ts`) are auto-loaded
- Each module exports an array of route configurations
- Routes are aggregated and registered automatically

### File Naming Convention
Route modules follow a strict naming pattern:
```
{priority}.{module-name}.ts
```

**Priority System (00-99):**
- `00-09`: Core/licensing routes (e.g., `00.licenses.ts`)
- `01-19`: Primary navigation routes (e.g., `01.home.ts`)
- `20-89`: Feature modules (e.g., `03.emr.ts`, `05.billing.ts`)
- `90-99`: Special/utility routes (e.g., `99.pinned.ts`)
- `settings.*`: Settings pages (e.g., `settings.01.myaccounts.ts`)

## File Structure

```
src/router/
├── index.ts                      # Router configuration and auto-loader
├── 00.licenses.ts               # Licensing routes
├── 01.home.ts                   # Home/dashboard routes
├── 02.registration.ts           # Patient registration routes
├── 03.emr.ts                    # Electronic Medical Records routes
├── 05.billing.ts                # Billing and invoicing routes
├── settings.01.myaccounts.ts    # Account settings routes
├── settings.02.facility.ts      # Facility settings routes
└── ...
```

## Route Module Structure

### Basic Route Pattern
```typescript
export default [
  {
    path: '/module-path',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Module Title',
      description: 'Module description for UI',
      nav: true, // or nav object for breadcrumbs
    },
    children: [
      {
        path: '',
        name: 'module-name',
        component: () => import('#/pages/module/ModulePage.vue'),
        props: route => ({
          // Optional route props
        }),
      },
    ],
  },
];
```

### Settings Route Pattern
```typescript
export default [
  {
    path: '/settings/category/subcategory',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Setting Title',
      navSettings: {
        breadcrumbs: ['Category', 'Subcategory'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-category-subcategory',
        component: () => import('#/pages/settings/SettingPage.vue'),
      },
    ],
  },
];
```

## Step-by-Step Guide: Creating a New Route Module

### 1. Determine Module Priority
Choose an appropriate numeric prefix based on the module's importance:
- Core features: 01-19
- Domain features: 20-89
- Settings: Use `settings.{priority}.{name}.ts`

### 2. Create the Route Module File
Create a new file following the naming convention:
```bash
# For a new inventory management module
touch src/router/10.inventory.ts

# For a new settings module
touch src/router/settings.10.inventory.ts
```

### 3. Define Route Structure
```typescript
// 10.inventory.ts
export default [
  {
    // Main route configuration
    path: '/inventory',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Inventory Management',
      description: 'Manage products, stock levels, and suppliers',
      nav: {
        breadcrumbs: ['Operations', 'Inventory'],
      },
    },
    children: [
      {
        path: '',
        name: 'inventory-dashboard',
        component: () => import('#/pages/inventory/Dashboard.vue'),
      },
    ],
  },
  // Additional routes for the module
  {
    path: '/inventory/products',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Products',
      nav: {
        breadcrumbs: ['Operations', 'Inventory', 'Products'],
      },
    },
    children: [
      {
        path: '',
        name: 'inventory-products',
        component: () => import('#/pages/inventory/Products.vue'),
      },
      {
        path: ':id',
        name: 'inventory-product-detail',
        component: () => import('#/pages/inventory/ProductDetail.vue'),
        props: true,
      },
    ],
  },
];
```

## Common Patterns

### 1. Layout Selection
Choose the appropriate layout based on the page type:
- `Dashboard.vue` - Main application pages with sidebar navigation
- `Settings.vue` - Settings pages with settings-specific navigation
- `Page.vue` - Full-page layouts without sidebar
- Custom layouts for specialized workflows (e.g., `EncounterWorkspace.vue`)

### 2. Meta Properties
Required meta properties for most routes:
```typescript
meta: {
  requiresAuth: true,                    // Requires user authentication
  requiresActiveOrganization: true,      // Requires organization context
  title: 'Page Title',                   // Display title
  description: 'Page description',       // Optional description
  nav: true,                             // Show in navigation (boolean or object)
}
```

### 3. Navigation Configuration
For breadcrumb navigation:
```typescript
// Regular pages
nav: {
  breadcrumbs: ['Parent', 'Current'],
}

// Settings pages
navSettings: {
  breadcrumbs: ['Category', 'Subcategory'],
}
```

### 4. Route Props
Pass data to components via props:
```typescript
props: route => ({
  id: route.params.id,
  action: route.query.action,
  filter: route.query.filter,
})
```

### 5. Nested Routes
For related pages under the same module:
```typescript
{
  path: '/module',
  component: () => import('#/layouts/Dashboard.vue'),
  children: [
    {
      path: '',
      name: 'module-index',
      component: () => import('#/pages/module/Index.vue'),
    },
    {
      path: 'create',
      name: 'module-create',
      component: () => import('#/pages/module/Create.vue'),
    },
    {
      path: ':id/edit',
      name: 'module-edit',
      component: () => import('#/pages/module/Edit.vue'),
      props: true,
    },
  ],
}
```

## Integration Points

### 1. Component Imports
- Use `#/` alias for src directory imports
- Lazy load components with dynamic imports
- Components typically located in `#/pages/` directory

### 2. Layout Components
Layouts are imported from the layouts directory:
```typescript
import('#/layouts/Dashboard.vue')
import('#/layouts/Settings.vue')
import('#/layouts/Page.vue')
```

### 3. Route Names
Follow the naming convention:
- Regular routes: `module-submodule-action`
- Settings routes: `settings-category-subcategory`
- Examples: `emr-encounters`, `billing-invoices-create`, `settings-accounts-profile`

## Do's and Don'ts

### Do's ✅
- Use numeric prefixes for route priority
- Lazy load all components
- Include required meta properties
- Follow naming conventions consistently
- Group related routes in the same file
- Use TypeScript for type safety
- Add descriptions for better UX

### Don'ts ❌
- Don't import components directly (use lazy loading)
- Don't skip meta properties for authenticated routes
- Don't use duplicate route names
- Don't mix settings routes with regular routes
- Don't hardcode URLs, use route names for navigation
- Don't forget breadcrumb configuration

## Checklist for New Routes

- [ ] File follows naming convention (`{priority}.{module}.ts`)
- [ ] Exports default array of route configurations
- [ ] Uses appropriate layout component
- [ ] Includes all required meta properties
- [ ] Components are lazy loaded
- [ ] Route names follow convention
- [ ] Breadcrumbs configured (if applicable)
- [ ] Props defined for dynamic routes
- [ ] TypeScript types are correct
- [ ] No duplicate paths or names
- [ ] Settings routes use Settings layout
- [ ] Regular routes use Dashboard layout

## Examples from Codebase

### Simple Module Route
```typescript
// 01.home.ts
export default [
  {
    path: '/home',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Home',
      description: 'Welcome to MYCURE—designed to elevate your clinic's operations',
      nav: true,
    },
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('#/pages/home/Home.vue'),
      },
    ],
  },
];
```

### Complex Module with Multiple Routes
```typescript
// 03.emr.ts
export default [
  {
    path: '/emr/bookings',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Bookings',
      description: 'View and manage bookings',
      nav: {
        breadcrumbs: ['Outpatient', 'EMR'],
      },
    },
    children: [
      {
        path: '',
        name: 'emr-bookings',
        component: () => import('#/pages/booking/Bookings.vue'),
        props: r => ({
          action: r.query.action,
          patient: r.query.patient,
          tag: 'emr',
        }),
      },
    ],
  },
  // Additional EMR routes...
];
```

### Settings Module Route
```typescript
// settings.01.myaccounts.ts
export default [
  {
    path: '/settings/accounts/profile',
    component: () => import('#/layouts/Settings.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Personal Information',
      navSettings: {
        breadcrumbs: ['Account', 'Profile'],
      },
    },
    children: [
      {
        path: '',
        name: 'settings-accounts-profile',
        component: () => import('#/pages/myaccounts/ProfileSetup.vue'),
      },
    ],
  },
];
```

## Notes for AI Agents

When creating new routes:
1. Always check existing route files for similar patterns
2. Ensure route names are unique across the entire application
3. Verify that imported components exist in the pages directory
4. Test that lazy loading works correctly
5. Confirm meta properties match application requirements
6. Validate that breadcrumb paths make sense in the navigation hierarchy