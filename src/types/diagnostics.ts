/**
 * TypeScript interfaces for diagnostic system with whitelist support
 * Matches the API schema definitions
 */

export interface DiagnosticTest {
  id: string;
  createdAt: string;
  createdBy: string;
  type: 'laboratory' | 'radiology';
  account?: string;
  facility?: string;
  name: string;
  nameAlias?: string;
  description?: string;
  disclaimer?: string;
  printTemplate?: string;
  printTemplateDetails?: any;
  section?: string;
  sectionCode?: string;
  isConfidential?: boolean;
  isWhitelisted?: boolean;
  whitelist?: string[];
  hl7IdentifierCod?: string;
  hl7IdentifierSys?: string;
  technicianLabel?: string;
  hideTechnician?: boolean;
  hidePathologist?: boolean;
  hideSonologist?: boolean;
  hideRadiologist?: boolean;
  hideCardiologist?: boolean;
  hiddenAt?: string;
  hiddenBy?: string;
  tags?: string[];
  recommendations?: DiagnosticTestRecommendation[];
  metadata?: any;
}

export interface DiagnosticTestRecommendation {
  id: string;
  label: string;
  level: 'optional' | 'required';
  sex: 'all' | 'male' | 'female';
  ageMin?: number;
  ageMax?: number;
}

export interface DiagnosticOrderTest {
  id: string;
  createdAt: string;
  createdBy: string;
  order: string;
  test: string;
  testName?: string;
  testNameAlias?: string;
  invoiceItem?: string;
  reports?: string[];
  type: 'laboratory' | 'radiology';
  facility?: string;
  patient?: string;
  encounter?: string;
  section?: string;
  sectionCode?: string;
  reason?: string;
  requestingPhysician?: string;
  medicalRecordOrder?: string;
  service?: string;
  tags?: string[];
  printTemplateValue?: string;
  draft?: boolean;
  resultsClaimedAt?: string;
  resultsClaimedBy?: string;
  forConfirmation?: boolean;
  confirmedAt?: string;
  confirmedBy?: string;
  completedAt?: string;
  completedBy?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  finalizedAt?: string;
  finalizedBy?: string;
  cancelledAt?: string;
  cancelledBy?: string;
  sentOutAt?: string;
  sentOutBy?: string;
  sentOutTo?: string;
  receivedAt?: string;
  receivedBy?: string;
  isConfidential?: boolean;
  isWhitelisted?: boolean;
  whitelist?: string[];
  remarks?: string;
  disclaimer?: string;
  estimatedReleaseAt?: string;
  technician?: string;
  specimen?: string;
  specimenNote?: string;
  specimenCollectedAt?: string;
  specimenHarvestMethod?: string;
  pathologist?: string;
  pathologistFee?: number;
  pathologistFeeType?: 'amount' | 'percentage';
  results?: DiagnosticTestResult[];
  imageLocation?: string;
  sonologist?: string;
  sonologistFee?: number;
  sonologistFeeType?: 'amount' | 'percentage';
  radiologist?: string;
  radiologistFee?: number;
  radiologistFeeType?: 'amount' | 'percentage';
  cardiologist?: string;
  cardiologistFee?: number;
  cardiologistFeeType?: 'amount' | 'percentage';
  report?: string;
  attachments?: DiagnosticTestAttachment[];
  attachmentURLs?: string[];
  $resultsRedacted?: boolean; // Virtual field for results redaction
}

export interface DiagnosticTestResult {
  id: string;
  note?: string;
  value?: any;
  values?: any[];
  sivalue?: any;
  sivalues?: any[];
  analyzer?: string;
  test?: string;
  testName?: string;
  measure?: string;
  measureName?: string;
}

export interface DiagnosticTestAttachment {
  file: string;
  filename?: string;
  attachedBy?: string;
  url?: string;
  type?: string;
}

export interface DiagnosticOrder {
  id: string;
  externalId?: string;
  type: 'laboratory' | 'radiology';
  createdAt: string;
  createdBy: any;
  facility?: any;
  patient?: any;
  encounter?: any;
  requestingPhysician?: string;
  reason?: string;
  diagnosisCode?: string;
  diagnosisText?: string;
  remarks?: string;
  tests?: DiagnosticOrderTest[];
}

/**
 * Whitelist access control interfaces
 */
export interface WhitelistMember {
  id: string;
  uid?: string;
  name?: string;
  role?: string;
}

export interface WhitelistAccessConfig {
  isWhitelisted: boolean;
  whitelist: (string | WhitelistMember)[];
  allowCreators: boolean;
  allowProcessors: boolean; // Users who completed, verified, finalized
}

/**
 * API error response for whitelist access denied
 */
export interface WhitelistAccessError {
  message: string;
  code: 'WHITELIST_ACCESS_DENIED' | 'WHITELIST_MODIFY_DENIED';
  details?: {
    testId: string;
    userId: string;
    requiredPermissions: string[];
  };
}

/**
 * Query parameters for diagnostic API calls
 */
export interface DiagnosticTestsQuery {
  type?: 'laboratory' | 'radiology';
  facility?: string;
  isWhitelisted?: boolean;
  $populate?: {
    measures?: any;
    whitelist?: any;
  };
  $expand?: string;
  $select?: string[];
}

export interface DiagnosticOrderTestsQuery {
  order?: string;
  test?: string;
  type?: 'laboratory' | 'radiology';
  facility?: string;
  patient?: string;
  encounter?: string;
  draft?: boolean;
  isWhitelisted?: boolean;
  $populate?: any;
  $expand?: string;
  $select?: string[];
}

/**
 * Cache invalidation configuration for whitelist changes
 */
export interface WhitelistCacheConfig {
  invalidateOnMemberChange: boolean;
  invalidateOnTestUpdate: boolean;
  cacheKeys: string[];
  ttl: number; // Time to live in seconds
}