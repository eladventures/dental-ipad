# Billing AR (Accounts Receivable) Reports System Documentation

## Overview

The Billing AR Reports system is a comprehensive accounts receivable management solution for healthcare facilities. It tracks money owed by insurance companies (HMOs), government agencies, and corporate partners through Statement of Accounts (SOAs).

## System Architecture

### Core Components

```
┌─────────────────────────────────────────────────────────────┐
│                     AR Reports Dashboard                      │
│  (billing-ar-reports.vue)                                   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐      │
│  │ SOA List    │  │ SOA Create  │  │ SOA Preview/ │      │
│  │ & Filter    │  │ Form        │  │ Edit         │      │
│  └─────────────┘  └─────────────┘  └──────────────┘      │
│         │                 │                 │              │
└─────────┼─────────────────┼─────────────────┼──────────────┘
          │                 │                 │
          └─────────────────┴─────────────────┘
                           │
                    ┌──────┴──────┐
                    │   Services   │
                    ├─────────────┤
                    │ billing-soas│
                    │ billing-items│
                    │ billing-payments│
                    │ insurance-contracts│
                    └─────────────┘
```

### Data Model

#### SOA (Statement of Account)
```javascript
{
  id: String,
  facility: String,              // Organization ID
  type: 'insurance-contract',
  customer: String,              // Insurance contract ID
  customerType: String,          // 'insurance-facility', 'corporate-partner-facility'
  customerSubtype: String,       // 'hmo', 'government', 'company'
  coveragePaymentMethod: String, // 'prepaid' (Cost Plus) or 'postpaid' (Advances)
  externalSOAId: String,        // External reference number
  LOANo: String,                // Letter of Authorization number
  invoiceItems: [String],       // Array of billing item IDs
  startAt: Date,                // Period start
  endAt: Date,                  // Period end
  preparedAt: Date,
  receivedAt: Date,             // When SOA was received by partner
  paymentTerms: Number,         // Payment terms in days
  paymentStatus: String,
  totalPaid: Number,
  createdAt: Date,
  createdBy: String,
  updatedAt: Date,
  updatedBy: String
}
```

## Key Features

### 1. SOA Creation Workflow

The SOA creation process (`billing-soa-form.vue`) follows these steps:

1. **Account Selection**
   ```javascript
   // Account types available
   const SOA_ACCOUNT_TYPE = [
     { name: 'HMO', type: 'hmo', customerType: 'insurance-facility', customerSubtype: 'hmo' },
     { name: 'Company', type: 'company', customerType: 'corporate-partner-facility' },
     { name: 'Government', type: 'government', customerType: 'insurance-facility', customerSubtype: 'government' },
     { name: 'Individual', type: 'individual', customerType: 'individual' }
   ];
   ```

2. **Invoice Item Selection**
   - Filter by date range and partner
   - Support for patient search
   - Multi-select capability
   - Real-time price calculation

3. **SOA Details Configuration**
   - External SOA number
   - Payment terms
   - Date received (for aging calculation)

### 2. AR Reports Dashboard

The main dashboard (`billing-ar-reports.vue`) provides:

#### Filtering Options
- **Date Range**: Filter by creation date
- **Account/Partner**: Select specific insurance contract
- **Status**: Fully Paid, Not Paid, Partially Paid
- **Coverage Type**: Cost Plus (prepaid) or Advances (postpaid)
- **Search**: By SOA ID or external SOA ID

#### Displayed Information
- External SOA number
- Account name (insurer)
- Coverage type
- Period covered
- Date prepared and received
- Payment terms
- Aging days
- Total amount
- Amount paid
- Payment status

### 3. SOA Management

The preview/edit component (`billing-soa-preview.vue`) offers:

#### Transactions Tab
- View all invoice items included in the SOA
- Patient, doctor, and service information
- Coverage-specific pricing

#### Collections Tab
- Add payments against the SOA
- Support multiple payment methods
- Track payment history
- Calculate remaining balance

## Data Flow

### 1. Invoice Creation to SOA Generation

```mermaid
graph LR
    A[Medical Encounter] --> B[Billing Invoice]
    B --> C[Billing Items]
    C --> D[SOA Creation]
    D --> E[Partner Receives SOA]
    E --> F[Payment Collection]
    F --> G[AR Report]
```

### 2. Population Strategy

The system uses an extensive population strategy to load all related data efficiently:

```javascript
const query = {
  facility,
  createdAt: { $gte: start, $lte: end },
  $populate: {
    contractData: {
      service: 'insurance-contracts',
      key: 'customer'
    },
    paymentsData: {
      service: 'billing-payments',
      method: 'find',
      localKey: 'id',
      foreignKey: 'target',
      type: 'soa'
    },
    invoiceItemsData: {
      service: 'billing-items',
      method: 'find',
      localKey: 'invoiceItems',
      foreignKey: 'id',
      $populate: {
        // Nested population for comprehensive data
        serviceData: { service: 'services' },
        variantData: { service: 'inventory-variants' },
        paymentsData: { service: 'billing-payments' },
        coveragesData: { service: 'insurance-contracts' },
        commissionsData: { service: 'organization-members' }
      }
    }
  }
};
```

## Pricing Calculations

### Partner-Specific Pricing

The system calculates different prices based on partner type:

```javascript
export function invoiceItemCoveragePrice(item, utils, partnerType, contractId) {
  const taxExclusive = item.invoiceData?.taxComplication === 'exclusive';
  
  // Map partner types to pricing categories
  const type = (partnerType === 'hmo' || partnerType === 'government') 
    ? 'insurance' 
    : 'corporate-partner';
    
  const subtype = partnerType === 'hmo' ? 'hmo' 
    : partnerType === 'government' ? 'government' 
    : undefined;

  // Calculate coverage-specific price
  if (contractId) {
    return utils.getBillingItemCoverageByContractIdPrice(item, contractId);
  }
  
  return utils.getBillingItemCoverageByInsurerTypePrice(item, type, subtype, taxExclusive);
}
```

### Total Calculation

```javascript
export function invoicesInsuranceTotalAmount(invoiceItems, insurerId, utils) {
  return (invoiceItems || []).reduce((sum, item) => {
    const amount = utils.getBillingItemCoverageByContractIdPrice(item, insurerId);
    return sum + amount;
  }, 0);
}
```

## State Management

The system uses Vuex for persistent state management:

```javascript
// State structure
{
  billingArReportsPagination: {
    page: 1,
    rowsPerPage: 10,
    sortBy: '',
    descending: false
  },
  billingArReportsDateFilter: {
    start: Date,
    end: Date
  },
  billingArReportsSearchText: '',
  billingArReportsStatusFilter: '',
  billingArReportsPartnerFilter: null,
  billingArReportsCoverageTypeFilter: null
}

// Helper functions for reactive binding
const pagination = syncVuexPaginationState('billingArReportsPagination');
const dateFilter = syncVuexState('table', 'billingArReportsDateFilter');
```

## Performance Optimizations

### 1. Chunked Loading

For large datasets, the system implements chunking:

```javascript
async loadInvoiceByIds(ids) {
  if (!Array.isArray(ids) || !ids.length) return [];
  
  // Split into chunks of 100 to avoid query limits
  const idsChunks = _.chunk(ids, 100);
  let invoices = [];
  
  for (const idsChunk of idsChunks) {
    const invoiceItems = await this.loadInvoiceByIds(idsChunk) || [];
    invoices = uniqBy(invoices.concat(invoiceItems), 'id');
  }
  
  return invoices;
}
```

### 2. Pagination

All data tables support server-side pagination to handle large datasets efficiently.

### 3. Lazy Loading

Invoice items are loaded only when needed, reducing initial load time.

## Payment Processing

### Payment Status Calculation

```javascript
// Automatic status determination
const balance = soa._total - soa._paid;
if (balance === 0) {
  soa._status = 'Fully Paid';
} else if (balance === soa._total) {
  soa._status = 'Not Paid';
} else {
  soa._status = 'Partially Paid';
}
```

### Aging Calculation

```javascript
// Calculate days since SOA was received
soa._agingDays = soa.receivedAt
  ? `${differenceInCalendarDays(new Date(), soa.receivedAt)} day(s)`
  : '';
```

## Export Functionality

The system supports Excel export with customizable mappings:

```javascript
export const AR_REPORTS_EXPORT_MAPPINGS = [
  { to: 'Ext SOA No', from: 'externalSOAId' },
  { to: 'Account Name', from: '_insurerName' },
  { to: 'Coverage Type', from: '_coveragePaymentMethod' },
  { to: 'Period Covered', from: '_dateRange' },
  { to: 'Date Prepared', from: '_preparedDate' },
  { to: 'Date Received', from: '_receivedDate' },
  { to: 'Payment Terms', from: 'paymentTerms' },
  { to: 'Aging Days', from: '_agingDays' },
  { to: 'Total Amount', from: '_total' },
  { to: 'Amount Paid', from: '_paid' },
  { to: 'Status', from: '_status' }
];
```

## Integration Points

### 1. Patient Management
- Links to patient records for demographics
- Patient search functionality in SOA creation

### 2. Provider Management
- Doctor information display
- Commission calculations

### 3. Service/Product Catalog
- Service and inventory variant pricing
- Action code support

### 4. Payment Methods
- Multiple payment method support
- Payment validation and tracking

## Security Considerations

1. **Role-Based Access**: SOA management requires appropriate billing permissions
2. **Audit Trail**: All SOA modifications are tracked with user and timestamp
3. **Data Validation**: Input validation for payment amounts and dates
4. **Partner Isolation**: Data filtered by facility to ensure multi-tenancy

## Common Use Cases

### 1. Monthly HMO Billing
1. Create SOA for HMO partner
2. Select all invoice items for the month
3. Set payment terms (typically 30-60 days)
4. Export and send to HMO
5. Track payment and aging

### 2. Corporate Account Management
1. Filter by corporate partner
2. Review outstanding balances
3. Generate aging report
4. Follow up on overdue accounts

### 3. Government Billing (PhilHealth)
1. Create SOA with specific requirements
2. Include required documentation
3. Track claim status
4. Monitor reimbursements

## Troubleshooting

### Common Issues

1. **Missing Invoice Items**
   - Verify items are finalized
   - Check date range filters
   - Ensure correct partner selection

2. **Incorrect Totals**
   - Verify coverage configuration
   - Check tax settings (inclusive/exclusive)
   - Validate pricing rules

3. **Performance Issues**
   - Large date ranges may be slow
   - Use specific filters to reduce data
   - Consider pagination limits

## Best Practices

1. **Regular SOA Generation**: Create SOAs promptly to maintain cash flow
2. **Accurate Dating**: Ensure received dates are recorded for aging accuracy
3. **Payment Reconciliation**: Regularly reconcile payments with partner remittances
4. **Export Backups**: Export AR reports regularly for backup and analysis
5. **Status Monitoring**: Review aging reports weekly to identify collection issues

## Future Enhancements

1. **Automated SOA Generation**: Schedule automatic SOA creation
2. **Email Integration**: Direct SOA delivery to partners
3. **Payment Portal**: Allow partners to view and pay online
4. **Advanced Analytics**: Predictive collection analytics
5. **Bulk Operations**: Mass SOA creation and updates