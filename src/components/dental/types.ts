/**
 * Dental Chart Types for iPad
 * Based on @lfh/ui dental-note types with iPad-specific extensions
 */

// Re-export base types from @lfh/ui for compatibility
export type SurfaceName =
  | 'buccal'
  | 'mesial'
  | 'palatal'
  | 'lingual'
  | 'distal'
  | 'occlusal'
  | 'cervical-buccal'
  | 'cervical-lingual';

export interface SurfaceData {
  name: SurfaceName;
  label: string;
  icdas: string;
  cast: string;
  status?: BaselineStatus;
}

export type BaselineStatus =
  | 'healthy'
  | 'caries-initial'
  | 'caries-moderate'
  | 'cavity'
  | 'restored-good'
  | 'restored-defective'
  | 'missing'
  | 'sealant'
  | 'crown';

export interface BaselineStatusOption {
  id: BaselineStatus;
  label: string;
  abbreviation: string;
  colorCoding: string;
  description?: string;
}

export interface ToothData {
  tooth: string;
  toothType: 'incisor' | 'canine' | 'premolar' | 'molar';
  quadrant: number;
  surfaces: SurfaceData[];
  notes?: string;
  procedure?: string;
  diagnosis?: string;
}

export interface DentalNoteRecord {
  id?: string;
  teeth?: string[];
  status?: DentalNoteStatus;
  surfaces?: SurfaceData[];
  icd10?: string;
  notes?: string;
  diagnosisCode?: string;
  diagnosisText?: string;
  diagnosis?: string;
  service?: { id: string; name: string };
  type?: string;
  subtype?: string;
  createdAt?: string;
  createdBy?: { id: string; name?: any };
}

export interface DentalNoteStatus {
  id?: string;
  type?: string;
  createdAt?: string | number;
  stages?: ('baseline' | 'order' | 'result')[];
  group?: string;
  statusType?: string;
  abbreviation?: string;
  colorCoding?: string;
  category?: string;
  suggestedRemarks?: string;
}

// Modal Props & Events
export interface ToothDetailModalProps {
  show: boolean;
  tooth: string;
  toothType: string;
  quadrant: number;
  existingData?: ToothData;
  procedures?: { id: string; name: string }[];
  diagnoses?: { id: string; name: string; code?: string }[];
}

export interface ToothDetailModalEmits {
  (e: 'update:show', value: boolean): void;
  (e: 'save', data: ToothData): void;
}

export interface SurfaceDetailModalProps {
  show: boolean;
  surfaceName: SurfaceName;
  surfaceLabel: string;
  existingData?: SurfaceData;
}

export interface SurfaceDetailModalEmits {
  (e: 'update:show', value: boolean): void;
  (e: 'save', data: SurfaceData): void;
}

// Component Props
export interface ICDASButtonRowProps {
  modelValue: string;
}

export interface CASTButtonRowProps {
  modelValue: string;
}

export interface BaselineStatusGridProps {
  modelValue: BaselineStatus | undefined;
}

export interface InteractiveToothDiagramProps {
  surfaces: SurfaceData[];
  onSurfaceClick?: (surface: SurfaceData) => void;
}

export interface SurfacesTableProps {
  surfaces: SurfaceData[];
  onSurfaceClick?: (surface: SurfaceData) => void;
}
