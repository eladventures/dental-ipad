/**
 * Dental Chart Constants for iPad
 * Re-exports from @lfh/ui with iPad-specific additions
 */

import type { BaselineStatus, BaselineStatusOption, SurfaceData, SurfaceName } from './types';

// Re-export from @lfh/ui for convenience
export { TEETH_OPTIONS, SURFACES, ICDAS_DEFAULTS, CAST_DEFAULTS } from '@lfh/ui/components/emr/records/dental-note/constants';

/**
 * ICDAS Codes (0-6) for iPad display
 * International Caries Detection and Assessment System
 */
export const ICDAS_CODES = [
  { value: '0', label: 'Sound', description: 'Sound tooth surface' },
  { value: '1', label: '1st Visual', description: 'First visual change in enamel' },
  { value: '2', label: '2nd Visual', description: 'Distinct visual change in enamel' },
  { value: '3', label: 'Breakdown', description: 'Localized enamel breakdown' },
  { value: '4', label: 'Shadow', description: 'Underlying dark shadow from dentin' },
  { value: '5', label: 'Cavity', description: 'Distinct cavity with visible dentin' },
  { value: '6', label: 'Extensive', description: 'Extensive distinct cavity' },
];

/**
 * CAST Codes (0-9) for iPad display
 * Caries Assessment Spectrum and Treatment
 */
export const CAST_CODES = [
  { value: '0', label: 'Sound', description: 'No visible evidence of caries' },
  { value: '1', label: 'Sealant', description: 'Fissures covered with sealant' },
  { value: '2', label: 'Restored', description: 'Restored with restorative material' },
  { value: '3', label: 'Enamel', description: 'Distinct visual change in enamel only' },
  { value: '4', label: 'Dentin', description: 'Internal caries-related discolouration in dentin' },
  { value: '5', label: 'Cavity-D', description: 'Distinct cavitation into dentin' },
  { value: '6', label: 'Pulp', description: 'Involvement of the pulp chamber' },
  { value: '7', label: 'Abscess', description: 'Pus containing swelling or sinus tract' },
  { value: '8', label: 'Extracted', description: 'Tooth removed due to caries' },
  { value: '9', label: 'Other', description: 'Does not correspond to other descriptions' },
];

/**
 * Baseline Status Options for 3x3 Grid
 * Based on dentalemon-5.png mockup pattern
 */
export const BASELINE_STATUS_OPTIONS: BaselineStatusOption[] = [
  {
    id: 'healthy',
    label: 'Healthy',
    abbreviation: 'H',
    colorCoding: '#22c55e', // green-500
    description: 'Sound tooth surface with no visible defects',
  },
  {
    id: 'caries-initial',
    label: 'Initial Caries',
    abbreviation: 'CI',
    colorCoding: '#fbbf24', // amber-400
    description: 'Early stage caries, enamel demineralization',
  },
  {
    id: 'caries-moderate',
    label: 'Moderate Caries',
    abbreviation: 'CM',
    colorCoding: '#f97316', // orange-500
    description: 'Progressed caries with visible enamel breakdown',
  },
  {
    id: 'cavity',
    label: 'Cavity',
    abbreviation: 'CV',
    colorCoding: '#ef4444', // red-500
    description: 'Open cavity requiring treatment',
  },
  {
    id: 'restored-good',
    label: 'Restored (Good)',
    abbreviation: 'RG',
    colorCoding: '#3b82f6', // blue-500
    description: 'Existing restoration in good condition',
  },
  {
    id: 'restored-defective',
    label: 'Restored (Defective)',
    abbreviation: 'RD',
    colorCoding: '#8b5cf6', // violet-500
    description: 'Existing restoration requiring replacement',
  },
  {
    id: 'missing',
    label: 'Missing',
    abbreviation: 'M',
    colorCoding: '#6b7280', // gray-500
    description: 'Tooth or surface is missing',
  },
  {
    id: 'sealant',
    label: 'Sealant',
    abbreviation: 'SE',
    colorCoding: '#06b6d4', // cyan-500
    description: 'Protective sealant applied',
  },
  {
    id: 'crown',
    label: 'Crown',
    abbreviation: 'CR',
    colorCoding: '#eab308', // yellow-500
    description: 'Prosthetic crown placed',
  },
];

/**
 * Get baseline status option by id
 */
export function getBaselineStatusById(id: BaselineStatus): BaselineStatusOption | undefined {
  return BASELINE_STATUS_OPTIONS.find(status => status.id === id);
}

/**
 * Get color for a baseline status
 */
export function getStatusColor(status: BaselineStatus | undefined): string {
  if (!status) return '#e5e7eb'; // gray-200
  const option = getBaselineStatusById(status);
  return option?.colorCoding || '#e5e7eb';
}

/**
 * Default surfaces for a tooth
 */
export const DEFAULT_SURFACES: SurfaceData[] = [
  { name: 'buccal', label: 'Buccal', icdas: '', cast: '' },
  { name: 'mesial', label: 'Mesial', icdas: '', cast: '' },
  { name: 'distal', label: 'Distal', icdas: '', cast: '' },
  { name: 'lingual', label: 'Lingual', icdas: '', cast: '' },
  { name: 'occlusal', label: 'Occlusal', icdas: '', cast: '' },
];

/**
 * Get quadrant label from tooth number
 * FDI notation: 11-18 (Q1), 21-28 (Q2), 31-38 (Q4), 41-48 (Q3)
 * Child: 51-55 (Q1), 61-65 (Q2), 71-75 (Q4), 81-85 (Q3)
 */
export function getQuadrantLabel(tooth: string): string {
  const num = parseInt(tooth, 10);
  const firstDigit = Math.floor(num / 10);

  const isChild = firstDigit >= 5;
  const quadrantMap: Record<number, string> = isChild
    ? { 5: 'Child Quadrant 1', 6: 'Child Quadrant 2', 7: 'Child Quadrant 4', 8: 'Child Quadrant 3' }
    : { 1: 'Adult Quadrant 1', 2: 'Adult Quadrant 2', 3: 'Adult Quadrant 4', 4: 'Adult Quadrant 3' };

  return quadrantMap[firstDigit] || 'Unknown Quadrant';
}

/**
 * Get tooth type based on tooth number
 */
export function getToothType(tooth: string): 'incisor' | 'canine' | 'premolar' | 'molar' {
  const num = parseInt(tooth, 10);
  const lastDigit = num % 10;

  if (lastDigit <= 2) return 'incisor';
  if (lastDigit === 3) return 'canine';
  if (lastDigit <= 5) return 'premolar';
  return 'molar';
}

/**
 * Surface positions for the interactive tooth diagram
 * Used to position clickable boxes around the tooth
 */
export const SURFACE_POSITIONS: Record<SurfaceName, { top?: string; left?: string; right?: string; bottom?: string }> = {
  'occlusal': { top: '35%', left: '25%' }, // Center
  'buccal': { top: '70%', left: '25%' }, // Bottom
  'lingual': { top: '0%', left: '25%' }, // Top
  'mesial': { top: '35%', left: '0%' }, // Left
  'distal': { top: '35%', right: '0%' }, // Right
  'palatal': { top: '0%', left: '25%' }, // Same as lingual for upper teeth
  'cervical-buccal': { top: '85%', left: '25%' },
  'cervical-lingual': { top: '-15%', left: '25%' },
};
