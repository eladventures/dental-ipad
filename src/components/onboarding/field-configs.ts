import type { PartialFieldConfig } from '@lfh/ui/components/data/field';
import { markRaw } from 'vue';
import { SignatureDialog } from '@lfh/ui/components/data/signature';
import type { ProfileInfoData, ProfessionalInfoData, ClinicInfoData } from './types';
import specialties from './specialties.json';

// Profile Info Field Config
export const PROFILE_INFO_FIELDS_CONFIG: PartialFieldConfig<ProfileInfoData> = {
  name: 'profileInfoForm',
  type: 'object',
  label: 'Profile Information',
  properties: {
    avatar: {
      type: 'image',
      name: 'avatar',
      label: 'Profile Photo (Optional)',
      input: {
        hideLabel: true,
      },
    },
    firstName: {
      type: 'text',
      name: 'firstName',
      label: 'First Name',
      input: {
        component: 'input',
        label: 'First Name',
        validate: 'required',
        props: {
          required: true,
          placeholder: 'Juan',
        },
      },
    },
    lastName: {
      type: 'text',
      name: 'lastName',
      label: 'Last Name',
      input: {
        component: 'input',
        label: 'Last Name',
        validate: 'required',
        props: {
          required: true,
          placeholder: 'Dela Cruz',
        },
      },
    },
    middleName: {
      type: 'text',
      name: 'middleName',
      label: 'Middle Name (Optional)',
      input: {
        component: 'input',
        label: 'Middle Name (Optional)',
        props: {
          placeholder: 'Santos',
        },
      },
    },
    phone: {
      type: 'tel',
      name: 'phone',
      label: 'Mobile Number (Optional)',
      input: {
        component: 'input',
        label: 'Mobile Number (Optional)',
        props: {
          type: 'tel',
          placeholder: '+63 912 345 6789',
        },
      },
    },
    email: {
      type: 'email',
      name: 'email',
      label: 'Email Address (Optional)',
      input: {
        component: 'input',
        label: 'Email Address (Optional)',
        props: {
          type: 'email',
          placeholder: 'juan@example.com',
        },
      },
    },
  },
};

export const PROFILE_INFO_FIELD_CLASSES = {
  avatar: 'col-span-full flex justify-center',
  firstName: 'col-span-full md:col-span-6',
  lastName: 'col-span-full md:col-span-6',
  middleName: 'col-span-full',
  phone: 'col-span-full',
  email: 'col-span-full',
};

// Professional Info Field Config
export const PROFESSIONAL_INFO_FIELDS_CONFIG: PartialFieldConfig<ProfessionalInfoData> = {
  name: 'professionalInfoForm',
  type: 'object',
  label: 'Professional Information',
  properties: {
    licenseNumber: {
      type: 'text',
      name: 'licenseNumber',
      label: 'License Number (Optional)',
      description: 'Your professional license or registration number',
      input: {
        component: 'input',
        label: 'License Number (Optional)',
        props: {
          placeholder: 'e.g., 1234567',
        },
      },
    },
    specialty: {
      type: 'select',
      name: 'specialty',
      label: 'Medical Specialty (Optional)',
      description: 'Select your medical specialty',
      options: specialties,
      input: {
        component: 'select',
        label: 'Medical Specialty (Optional)',
        props: {
          multiple: true,
          placeholder: 'Select your specialty',
        },
      },
    },
    practicingSince: {
      type: 'date',
      name: 'practicingSince',
      label: 'Practicing Since (Optional)',
      description: 'Date when you started practicing professionally',
      input: {
        component: 'input',
        label: 'Practicing Since (Optional)',
        props: {
          type: 'date',
          placeholder: 'Select date when you started practicing',
        },
      },
    },
    signature: {
      type: 'image',
      name: 'signature',
      label: 'Professional Signature (Optional)',
      description: 'Your digital signature for prescriptions and medical documents',
      input: {
        component: markRaw(SignatureDialog),
        label: 'Professional Signature (Optional)',
        hideLabel: false,
        props: {
          width: '100%',
          height: '200px',
          backgroundColor: 'rgba(255,255,255,1)',
          penColor: '#000',
          triggerLabel: 'Add Signature',
        },
      },
    },
  },
};

export const PROFESSIONAL_INFO_FIELD_CLASSES = {
  licenseNumber: 'col-span-full',
  specialty: 'col-span-full',
  practicingSince: 'col-span-full',
  signature: 'col-span-full',
};

// Clinic Info Field Config
export const CLINIC_INFO_FIELDS_CONFIG: PartialFieldConfig<ClinicInfoData> = {
  name: 'clinicInfoForm',
  type: 'object',
  label: 'Clinic Information',
  properties: {
    name: {
      type: 'text',
      name: 'name',
      label: 'Clinic Name',
      description: 'This will be displayed on receipts and reports',
      input: {
        component: 'input',
        label: 'Clinic Name',
        validate: 'required',
        props: {
          placeholder: 'Enter your clinic name',
        },
      },
    },
    description: {
      type: 'text',
      name: 'description',
      label: 'Description (Optional)',
      input: {
        component: 'textarea',
        label: 'Description (Optional)',
        props: {
          placeholder: 'Brief description of your clinic',
        },
      },
    },
    phone: {
      type: 'tel',
      name: 'phone',
      label: 'Phone Number (Optional)',
      input: {
        component: 'input',
        label: 'Phone Number (Optional)',
        props: {
          type: 'tel',
          placeholder: '+63 123 456 7890',
        },
      },
    },
    email: {
      type: 'email',
      name: 'email',
      label: 'Email Address (Optional)',
      input: {
        component: 'input',
        label: 'Email Address (Optional)',
        props: {
          type: 'email',
          placeholder: 'clinic@example.com',
        },
      },
    },
    address: {
      type: 'text',
      name: 'address',
      label: 'Address (Optional)',
      input: {
        component: 'textarea',
        label: 'Address (Optional)',
        props: {
          placeholder: 'Clinic address',
        },
      },
    },
  },
};

export const CLINIC_INFO_FIELD_CLASSES = {
  name: 'col-span-full',
  description: 'col-span-full',
  phone: 'col-span-full',
  email: 'col-span-full',
  address: 'col-span-full',
};
