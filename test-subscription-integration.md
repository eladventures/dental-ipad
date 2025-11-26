# Subscription-Based Module Access Integration Test

## Overview
This document describes the integration of subscription-based module access control in the MYCURE app Dashboard.vue.

## Changes Made

### 1. Created Subscription Composable
- **File**: `/src/composables/subscription.ts`
- **Purpose**: Provides subscription-based module access checking
- **Key Functions**:
  - `isModuleEnabled(moduleName)`: Checks if a single module is enabled
  - `areModulesEnabled(moduleNames)`: Checks if multiple modules are enabled
  - `subscriptionStatus`: Debugging information

### 2. Updated Dashboard Navigation
- **File**: `/src/layouts/Dashboard.vue`
- **Changes**:
  - Imported `useModuleSubscriptionAccess` composable
  - Added subscription filtering to the `routes` computed property
  - Integrated with existing role-based filtering

### 3. Module Subscription Mapping
The following modules are mapped to subscription fields:

| Module Name | Subscription Field | Type |
|------------|-------------------|------|
| `ris` | `ris` | Subscription-based |
| `lis` | `lis` | Subscription-based |
| `pme` | `pme` | Subscription-based |
| `inventory` | `inventory` | Subscription-based |
| `pharmacy` | `pharmacy` | Subscription-based |
| `procedures` | `pme` | Subscription-based (part of PME) |
| `insurance` | `philhealthEclaims` | Subscription-based |
| `registration` | `null` | Core module (always available) |
| `medicalRecords` | `null` | Core module (always available) |
| `onlineBooking` | `null` | Core module (always available) |
| `billing` | `null` | Core module (always available) |

## How It Works

### Navigation Filtering Logic
The `routes` computed property in Dashboard.vue now filters navigation items based on:

1. **Route Metadata**: Route must have `meta.nav` property
2. **Role-based Access**: User must have appropriate role for the module
3. **Subscription-based Access**: Organization must have active subscription for non-core modules

### Filtering Process
```typescript
const routes = computed(() => router.options.routes.filter(r => {
  // ... existing breadcrumb logic ...
  
  // Role checker (existing)
  const roles = applicable.roles || [];
  if (roles.length && !roles.some(r => activeMembershipRolesMap.value.has(r))) return false;

  // NEW: Subscription/module checker
  const modules = applicable.modules || [];
  if (modules.length && !modules.every(module => isModuleEnabled.value(module))) return false;

  return true;
}));
```

### Subscription Status Checking
For a module to be accessible:
1. Organization must have a subscription
2. Subscription status must be: `active`, `trialing`, or `past_due`
3. The specific module field must be `true` in the subscription

## Testing

### Manual Testing Steps
1. **Test Core Modules**: Verify that Registration, EMR, Booking, and Billing are always visible regardless of subscription
2. **Test Subscription Modules**: 
   - With active subscription: Verify RIS, LIS, PME, etc. are visible when subscribed
   - Without subscription: Verify these modules are hidden
3. **Test Combined Filtering**: Verify that both role AND subscription requirements must be met

### Test Scenarios
| Scenario | Role | Subscription | Expected Result |
|----------|------|-------------|----------------|
| Admin with RIS subscription | admin | ris: true | RIS visible |
| Admin without RIS subscription | admin | ris: false | RIS hidden |
| Non-admin with RIS subscription | nurse | ris: true | RIS hidden (role restriction) |
| Admin with core module | admin | any | Core modules visible |

## Benefits
1. **Automatic Filtering**: Navigation automatically reflects subscription status
2. **Consistent Experience**: Users only see modules they can actually use
3. **Centralized Logic**: Single source of truth for module access
4. **Maintainable**: Easy to add new modules or change subscription mappings
5. **Performance**: Reactive updates when subscription changes

## Future Enhancements
1. Add loading states for subscription data
2. Add error handling for subscription API failures
3. Add user feedback when modules are unavailable due to subscription
4. Extend to other parts of the application beyond navigation
