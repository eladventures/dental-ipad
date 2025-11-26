/**
 * Healthcare-specific mock data utilities for testing
 * Provides realistic medical data patterns for diagnostic services testing
 */

export interface MockHealthcareUser {
  id: string;
  name: {
    firstName: string;
    lastName: string;
  };
  doctorPractice?: {
    specialties: string[];
    professions: string[];
    licenses?: string[];
    certifications?: string[];
  };
  role?: string;
  title?: string;
  profession?: string;
  avatar?: string;
  picURL?: string;
}

export interface MockAmendment {
  _id: string;
  _createdAt: string | number;
  _createdBy: MockHealthcareUser;
  _updatedAt?: string | number;
  _updatedBy?: MockHealthcareUser;
  _changes: any;
  test?: any;
  id?: string;
}

export interface MockPmeAmendment {
  id: string;
  _createdAt: string | number;
  _createdBy: string;
  _type: string;
  _record?: string;
  type: string;
  encounter?: string;
  patient?: string;
  facility?: string;
  creatorRoles?: string[];
  $populated?: {
    _createdBy: any;
  };
}

/**
 * Healthcare professional roles and specialties
 */
export const HEALTHCARE_ROLES = {
  // Medical Doctors
  ATTENDING_PHYSICIAN: 'ATTENDING_PHYSICIAN',
  RESIDENT_PHYSICIAN: 'RESIDENT_PHYSICIAN',
  INTERN: 'INTERN',
  CHIEF_OF_STAFF: 'CHIEF_OF_STAFF',
  DEPARTMENT_HEAD: 'DEPARTMENT_HEAD',
  MEDICAL_DIRECTOR: 'MEDICAL_DIRECTOR',
  
  // Nursing Staff
  REGISTERED_NURSE: 'REGISTERED_NURSE',
  LICENSED_PRACTICAL_NURSE: 'LICENSED_PRACTICAL_NURSE',
  NURSE_PRACTITIONER: 'NURSE_PRACTITIONER',
  CHARGE_NURSE: 'CHARGE_NURSE',
  NURSING_SUPERVISOR: 'NURSING_SUPERVISOR',
  
  // Laboratory Staff
  MEDICAL_TECHNOLOGIST: 'MEDICAL_TECHNOLOGIST',
  LABORATORY_TECHNICIAN: 'LABORATORY_TECHNICIAN',
  PATHOLOGIST: 'PATHOLOGIST',
  CLINICAL_LABORATORY_SCIENTIST: 'CLINICAL_LABORATORY_SCIENTIST',
  
  // Radiology Staff
  RADIOLOGIC_TECHNOLOGIST: 'RADIOLOGIC_TECHNOLOGIST',
  RADIOLOGIST: 'RADIOLOGIST',
  ULTRASOUND_TECHNICIAN: 'ULTRASOUND_TECHNICIAN',
  CT_TECHNOLOGIST: 'CT_TECHNOLOGIST',
  MRI_TECHNOLOGIST: 'MRI_TECHNOLOGIST',
  
  // PME Specific
  PME_PHYSICIAN: 'PME_PHYSICIAN',
  OCCUPATIONAL_PHYSICIAN: 'OCCUPATIONAL_PHYSICIAN',
  PME_EXAMINER: 'PME_EXAMINER',
  PME_MEDICAL_DIRECTOR: 'PME_MEDICAL_DIRECTOR',
  OCCUPATIONAL_HEALTH_SPECIALIST: 'OCCUPATIONAL_HEALTH_SPECIALIST',
  
  // Administrative
  MEDICAL_RECORDS_CLERK: 'MEDICAL_RECORDS_CLERK',
  HEALTH_INFORMATION_MANAGER: 'HEALTH_INFORMATION_MANAGER',
  QUALITY_ASSURANCE_COORDINATOR: 'QUALITY_ASSURANCE_COORDINATOR',
};

export const MEDICAL_SPECIALTIES = [
  'Internal Medicine',
  'Cardiology',
  'Pulmonology',
  'Neurology',
  'Gastroenterology',
  'Endocrinology',
  'Nephrology',
  'Hematology',
  'Oncology',
  'Rheumatology',
  'Infectious Disease',
  'Critical Care Medicine',
  'Emergency Medicine',
  'Family Medicine',
  'General Surgery',
  'Orthopedic Surgery',
  'Anesthesiology',
  'Radiology',
  'Pathology',
  'Clinical Pathology',
  'Anatomical Pathology',
  'Occupational Medicine',
  'Preventive Medicine',
  'Interventional Cardiology',
  'Dermatology',
  'Ophthalmology',
  'Otolaryngology',
  'Urology',
  'Obstetrics and Gynecology',
  'Pediatrics',
  'Psychiatry',
  'Physical Medicine and Rehabilitation',
];

/**
 * Create a mock healthcare user with realistic medical roles
 */
export function createMockHealthcareUser(overrides: Partial<MockHealthcareUser> = {}): MockHealthcareUser {
  const defaults: MockHealthcareUser = {
    id: `user_${Math.random().toString(36).substr(2, 9)}`,
    name: {
      firstName: 'Dr. John',
      lastName: 'Smith',
    },
    doctorPractice: {
      specialties: ['Internal Medicine'],
      professions: ['Attending Physician'],
      licenses: ['MD-123456'],
      certifications: ['ABIM Board Certified'],
    },
    role: HEALTHCARE_ROLES.ATTENDING_PHYSICIAN,
    title: 'Attending Physician',
    avatar: 'https://clinic.example.com/avatars/default.jpg',
  };

  return { ...defaults, ...overrides };
}

/**
 * Create mock amendment data for diagnostic orders testing
 */
export function createMockAmendment(overrides: Partial<MockAmendment> = {}): MockAmendment {
  const defaults: MockAmendment = {
    _id: `amend_${Math.random().toString(36).substr(2, 9)}`,
    _createdAt: '2024-01-15T10:30:00Z',
    _createdBy: createMockHealthcareUser(),
    _updatedAt: '2024-01-15T10:35:00Z',
    _updatedBy: createMockHealthcareUser({
      name: { firstName: 'Dr. Update', lastName: 'User' },
    }),
    _changes: {
      status: { from: 'pending', to: 'completed' },
      results: 'Normal findings',
    },
    test: {
      id: `test_${Math.random().toString(36).substr(2, 9)}`,
      name: 'Complete Blood Count',
      type: 'laboratory',
    },
  };

  return { ...defaults, ...overrides };
}

/**
 * Create mock PME amendment for PME testing
 */
export function createMockPmeAmendment(overrides: Partial<MockPmeAmendment> = {}): MockPmeAmendment {
  const defaults: MockPmeAmendment = {
    id: `pme_record_${Math.random().toString(36).substr(2, 9)}`,
    _createdAt: '2024-01-15T14:30:00Z',
    _createdBy: `member_${Math.random().toString(36).substr(2, 9)}`,
    _type: 'update',
    _record: `original_${Math.random().toString(36).substr(2, 9)}`,
    type: 'ape-report',
    encounter: `encounter_${Math.random().toString(36).substr(2, 9)}`,
    patient: `patient_${Math.random().toString(36).substr(2, 9)}`,
    facility: `facility_${Math.random().toString(36).substr(2, 9)}`,
    creatorRoles: [HEALTHCARE_ROLES.PME_PHYSICIAN, HEALTHCARE_ROLES.OCCUPATIONAL_PHYSICIAN],
  };

  return { ...defaults, ...overrides };
}

/**
 * Create mock PME amendment with populated user data
 */
export function createMockPmeAmendmentWithPopulated(overrides: Partial<MockPmeAmendment> = {}): MockPmeAmendment {
  const baseAmendment = createMockPmeAmendment(overrides);
  
  return {
    ...baseAmendment,
    $populated: {
      _createdBy: {
        uid: baseAmendment._createdBy,
        person: createMockHealthcareUser({
          name: { firstName: 'Dr. PME', lastName: 'Specialist' },
          doctorPractice: {
            specialties: ['Occupational Medicine'],
            professions: ['Occupational Health Physician'],
            certifications: ['COEM Board Certified'],
          },
          role: HEALTHCARE_ROLES.PME_PHYSICIAN,
        }),
        picURL: 'https://clinic.example.com/pme/specialist.jpg',
        roles: [HEALTHCARE_ROLES.PME_PHYSICIAN, HEALTHCARE_ROLES.MEDICAL_DIRECTOR],
      },
    },
  };
}

/**
 * Laboratory test amendment scenarios
 */
export const LAB_AMENDMENT_SCENARIOS = {
  CRITICAL_VALUE: {
    _changes: {
      results: {
        from: 'Pending',
        to: 'Critical - Glucose: 450 mg/dL',
      },
      status: { from: 'pending', to: 'critical_alert' },
      criticalAlert: true,
      physicianNotified: true,
    },
  },
  
  NORMAL_RESULT: {
    _changes: {
      results: {
        from: 'Pending verification',
        to: 'Within normal limits',
      },
      status: { from: 'pending', to: 'completed' },
    },
  },
  
  CORRECTION: {
    _changes: {
      results: {
        from: 'Hemoglobin: 12.5 g/dL',
        to: 'Hemoglobin: 12.8 g/dL (corrected)',
        reason: 'Sample reprocessed due to initial analyzer error',
      },
      status: { from: 'completed', to: 'corrected' },
    },
  },
  
  VERIFICATION: {
    _changes: {
      verificationStatus: { from: 'unverified', to: 'verified' },
      verifiedBy: 'pathologist_001',
      verifiedAt: '2024-01-15T11:00:00Z',
    },
  },
};

/**
 * Radiology test amendment scenarios
 */
export const RADIOLOGY_AMENDMENT_SCENARIOS = {
  INTERPRETATION: {
    _changes: {
      interpretation: {
        from: 'Pending radiologist review',
        to: 'No acute cardiopulmonary abnormalities',
      },
      status: { from: 'pending', to: 'interpreted' },
    },
  },
  
  ADDENDUM: {
    _changes: {
      addendum: {
        from: null,
        to: 'Addendum: Upon further review, small nodule noted in right lower lobe. Recommend follow-up CT in 3 months.',
      },
      status: { from: 'finalized', to: 'amended' },
    },
  },
  
  TECHNICAL_REPEAT: {
    _changes: {
      technicalQuality: {
        from: 'suboptimal',
        to: 'adequate',
        reason: 'Study repeated due to patient motion artifacts',
      },
      status: { from: 'needs_repeat', to: 'completed' },
    },
  },
};

/**
 * PME amendment scenarios
 */
export const PME_AMENDMENT_SCENARIOS = {
  INITIAL_EXAM: {
    amendmentType: 'initial_examination',
    medicalFindings: {
      vitalSigns: {
        bp: '120/80 mmHg',
        pulse: '72 bpm',
        temp: '98.6°F',
        weight: '70 kg',
        height: '170 cm',
      },
      physicalExam: 'Normal physical examination',
      medicalHistory: 'No significant past medical history',
    },
  },
  
  LAB_REVIEW: {
    amendmentType: 'laboratory_review',
    labFindings: {
      cbc: 'Complete Blood Count - within normal limits',
      chemistry: 'Basic metabolic panel - normal',
      urinalysis: 'Normal urinalysis',
      drugScreen: 'Negative for substances of abuse',
    },
  },
  
  MEDICAL_CLEARANCE: {
    amendmentType: 'medical_clearance',
    medicalClearance: {
      status: 'FIT_FOR_DUTY',
      restrictions: 'None',
      followUp: 'Annual examination recommended',
      physicalDemands: 'Cleared for all physical demands of position',
    },
  },
  
  CONDITIONAL_CLEARANCE: {
    amendmentType: 'conditional_clearance',
    medicalClearance: {
      status: 'FIT_WITH_RESTRICTIONS',
      restrictions: 'No lifting > 25 lbs, hearing protection required',
      followUp: 'Follow-up in 6 months',
      accommodations: 'Workplace hearing protection mandatory',
    },
  },
  
  UNFIT_DETERMINATION: {
    amendmentType: 'medical_disqualification',
    medicalClearance: {
      status: 'UNFIT_FOR_DUTY',
      restrictions: 'Not cleared for safety-sensitive positions',
      followUp: 'Re-evaluation after treatment completion',
      medicalConditions: ['Uncontrolled hypertension', 'Visual impairment'],
    },
  },
};

/**
 * Create comprehensive test data sets for different scenarios
 */
export function createTestDataSet(scenario: 'LIS_WORKFLOW' | 'RIS_WORKFLOW' | 'PME_WORKFLOW') {
  switch (scenario) {
    case 'LIS_WORKFLOW':
      return [
        createMockAmendment({
          _createdBy: createMockHealthcareUser({
            name: { firstName: 'Lab', lastName: 'Tech' },
            profession: 'Medical Technologist',
            role: HEALTHCARE_ROLES.MEDICAL_TECHNOLOGIST,
            doctorPractice: undefined,
          }),
          ...LAB_AMENDMENT_SCENARIOS.NORMAL_RESULT,
        }),
        createMockAmendment({
          _createdBy: createMockHealthcareUser({
            name: { firstName: 'Dr. Path', lastName: 'Ologist' },
            doctorPractice: { specialties: ['Clinical Pathology'], professions: ['Pathologist'] },
            role: HEALTHCARE_ROLES.PATHOLOGIST,
          }),
          ...LAB_AMENDMENT_SCENARIOS.VERIFICATION,
        }),
      ];
      
    case 'RIS_WORKFLOW':
      return [
        createMockAmendment({
          _createdBy: createMockHealthcareUser({
            name: { firstName: 'Radio', lastName: 'Tech' },
            profession: 'Radiologic Technologist',
            role: HEALTHCARE_ROLES.RADIOLOGIC_TECHNOLOGIST,
            doctorPractice: undefined,
          }),
          test: { id: 'chest_xray_001', name: 'Chest X-Ray', type: 'radiology' },
          ...RADIOLOGY_AMENDMENT_SCENARIOS.INTERPRETATION,
        }),
        createMockAmendment({
          _createdBy: createMockHealthcareUser({
            name: { firstName: 'Dr. Radio', lastName: 'Logist' },
            doctorPractice: { specialties: ['Diagnostic Radiology'], professions: ['Radiologist'] },
            role: HEALTHCARE_ROLES.RADIOLOGIST,
          }),
          ...RADIOLOGY_AMENDMENT_SCENARIOS.ADDENDUM,
        }),
      ];
      
    case 'PME_WORKFLOW':
      return [
        createMockPmeAmendmentWithPopulated({
          ...PME_AMENDMENT_SCENARIOS.INITIAL_EXAM,
        }),
        createMockPmeAmendmentWithPopulated({
          $populated: {
            _createdBy: {
              person: createMockHealthcareUser({
                name: { firstName: 'Dr. Occup', lastName: 'Medicine' },
                doctorPractice: {
                  specialties: ['Occupational Medicine'],
                  professions: ['Occupational Health Physician'],
                },
              }),
            },
          },
          ...PME_AMENDMENT_SCENARIOS.MEDICAL_CLEARANCE,
        }),
      ];
      
    default:
      return [];
  }
}

/**
 * Mock data for edge cases and error scenarios
 */
export const EDGE_CASE_DATA = {
  NULL_USER: createMockAmendment({
    _createdBy: null as any,
    _updatedBy: null as any,
  }),
  
  EMPTY_USER: createMockAmendment({
    _createdBy: {} as any,
    _updatedBy: {} as any,
  }),
  
  MISSING_NAME: createMockAmendment({
    _createdBy: {
      id: 'user_no_name',
      role: HEALTHCARE_ROLES.REGISTERED_NURSE,
    } as any,
  }),
  
  INVALID_TIMESTAMP: createMockAmendment({
    _createdAt: 'not-a-date' as any,
    _updatedAt: null as any,
  }),
  
  MULTILINGUAL_USER: createMockAmendment({
    _createdBy: createMockHealthcareUser({
      name: { firstName: '田中', lastName: '太郎' },
      profession: '放射線技師',
      doctorPractice: {
        specialties: ['画像診断学'],
        professions: ['放射線科医'],
      },
    }),
  }),
  
  COMPLEX_MEDICAL_DATA: createMockAmendment({
    _changes: {
      criticalValues: {
        from: [],
        to: [
          { parameter: 'Troponin I', value: '15.2 ng/mL', reference: '< 0.04 ng/mL', critical: true },
          { parameter: 'CK-MB', value: '45 ng/mL', reference: '< 6.3 ng/mL', critical: true },
        ],
      },
      clinicalSignificance: 'Elevated cardiac enzymes consistent with acute myocardial infarction',
      recommendedActions: [
        'Immediate cardiology consultation',
        'Serial troponin monitoring',
        'ECG monitoring',
        'Chest pain protocol activation',
      ],
      physicianNotification: {
        timestamp: '2024-01-15T10:32:00Z',
        method: 'phone_call',
        physician: 'Dr. Emergency Medicine',
        acknowledged: true,
      },
    },
  }),
};

/**
 * Utility functions for test data generation
 */
export const TEST_UTILITIES = {
  /**
   * Generate a series of timestamps for chronological testing
   */
  generateTimestampSeries(count: number, startDate = '2024-01-15T08:00:00Z', intervalMinutes = 60): string[] {
    const timestamps: string[] = [];
    const currentTime = new Date(startDate);
    
    for (let i = 0; i < count; i++) {
      timestamps.push(currentTime.toISOString());
      currentTime.setMinutes(currentTime.getMinutes() + intervalMinutes);
    }
    
    return timestamps;
  },
  
  /**
   * Create a medical workflow chain with proper sequencing
   */
  createMedicalWorkflowChain(workflowType: 'lab' | 'radiology' | 'pme'): MockAmendment[] | MockPmeAmendment[] {
    const timestamps = TEST_UTILITIES.generateTimestampSeries(3);
    
    switch (workflowType) {
      case 'lab':
        return [
          createMockAmendment({
            _createdAt: timestamps[0],
            _createdBy: createMockHealthcareUser({
              name: { firstName: 'Tech', lastName: 'Collection' },
              role: HEALTHCARE_ROLES.LABORATORY_TECHNICIAN,
            }),
            _changes: { specimenCollected: true, status: 'collected' },
          }),
          createMockAmendment({
            _createdAt: timestamps[1],
            _createdBy: createMockHealthcareUser({
              name: { firstName: 'Tech', lastName: 'Analysis' },
              role: HEALTHCARE_ROLES.MEDICAL_TECHNOLOGIST,
            }),
            ...LAB_AMENDMENT_SCENARIOS.NORMAL_RESULT,
          }),
          createMockAmendment({
            _createdAt: timestamps[2],
            _createdBy: createMockHealthcareUser({
              name: { firstName: 'Dr. Path', lastName: 'Review' },
              role: HEALTHCARE_ROLES.PATHOLOGIST,
              doctorPractice: { specialties: ['Clinical Pathology'], professions: ['Pathologist'] },
            }),
            ...LAB_AMENDMENT_SCENARIOS.VERIFICATION,
          }),
        ];
        
      case 'radiology':
        return [
          createMockAmendment({
            _createdAt: timestamps[0],
            _createdBy: createMockHealthcareUser({
              name: { firstName: 'Tech', lastName: 'Imaging' },
              role: HEALTHCARE_ROLES.RADIOLOGIC_TECHNOLOGIST,
            }),
            _changes: { imageAcquisition: 'completed', status: 'acquired' },
          }),
          createMockAmendment({
            _createdAt: timestamps[1],
            _createdBy: createMockHealthcareUser({
              name: { firstName: 'Dr. Radio', lastName: 'Preliminary' },
              role: HEALTHCARE_ROLES.RADIOLOGIST,
              doctorPractice: { specialties: ['Diagnostic Radiology'], professions: ['Radiologist'] },
            }),
            ...RADIOLOGY_AMENDMENT_SCENARIOS.INTERPRETATION,
          }),
          createMockAmendment({
            _createdAt: timestamps[2],
            _createdBy: createMockHealthcareUser({
              name: { firstName: 'Dr. Radio', lastName: 'Final' },
              role: HEALTHCARE_ROLES.RADIOLOGIST,
              doctorPractice: { specialties: ['Diagnostic Radiology'], professions: ['Radiologist'] },
            }),
            _changes: { finalReport: 'Final interpretation confirmed', status: 'finalized' },
          }),
        ];
        
      case 'pme':
        return [
          createMockPmeAmendmentWithPopulated({
            _createdAt: timestamps[0],
            ...PME_AMENDMENT_SCENARIOS.INITIAL_EXAM,
          }),
          createMockPmeAmendmentWithPopulated({
            _createdAt: timestamps[1],
            ...PME_AMENDMENT_SCENARIOS.LAB_REVIEW,
          }),
          createMockPmeAmendmentWithPopulated({
            _createdAt: timestamps[2],
            ...PME_AMENDMENT_SCENARIOS.MEDICAL_CLEARANCE,
          }),
        ];
        
      default:
        return [];
    }
  },
  
  /**
   * Generate realistic healthcare professional names
   */
  generateHealthcareProfessionalName(specialty?: string): { firstName: string; lastName: string } {
    const firstNames = [
      'Dr. Maria', 'Dr. John', 'Dr. Sarah', 'Dr. Michael', 'Dr. Jennifer',
      'Dr. David', 'Dr. Lisa', 'Dr. Robert', 'Dr. Patricia', 'Dr. James',
      'Nurse Emily', 'Nurse Carlos', 'Tech Amanda', 'Tech Kevin',
    ];
    
    const lastNames = [
      'Rodriguez', 'Smith', 'Johnson', 'Brown', 'Davis', 'Wilson',
      'Martinez', 'Garcia', 'Miller', 'Anderson', 'Taylor', 'Thomas',
      'Jackson', 'White', 'Harris', 'Martin', 'Thompson', 'Moore',
    ];
    
    const randomFirst = firstNames[Math.floor(Math.random() * firstNames.length)];
    const randomLast = lastNames[Math.floor(Math.random() * lastNames.length)];
    
    return { firstName: randomFirst, lastName: randomLast };
  },
};