export interface Guide {
  id: string;
  title?: string;
  route?: string | { name: string };
  handler?: string;
  bgImageUrl?: string;
  icon?: string;
  roles?: string[];
}

export const GUIDES: Guide[] = [
  {
    id: 'update-your-profile',
    title: 'Update your Profile',
    route: { name: 'settings-accounts-profile' },
    bgImageUrl: new URL('#/assets/images/launchpad/update-your-profile.png', import.meta.url).href,
    icon: 'UserCircle',
  },
  {
    id: 'invite-your-staff',
    title: 'Invite your Staff',
    route: { name: 'settings-facility-members' },
    bgImageUrl: new URL('#/assets/images/launchpad/invite-your-staff.png', import.meta.url).href,
    icon: 'Users',
    roles: ['admin', 'superadmin'],
  },
  {
    id: 'add-your-services',
    title: 'Add your Services',
    route: { name: 'settings-services' },
    bgImageUrl: new URL('#/assets/images/launchpad/add-your-services.png', import.meta.url).href,
    icon: 'ScrollText',
    roles: ['admin', 'superadmin'],
  },
  {
    id: 'customize-your-emr',
    title: 'Customize your EMR',
    route: { name: 'settings-emr-configuration' },
    bgImageUrl: new URL('#/assets/images/launchpad/customize-your-emr.png', import.meta.url).href,
    icon: 'Settings',
    roles: [
      'admin',
      'superadmin',
      'clinic_manager',
      'medical_head',
      'doctor',
      'dentist',
      'nurse_head',
      'nurse',
    ],
  },
  {
    id: 'send-quick-feedback',
    title: 'Send Quick Feedback',
    handler: 'openSupportChat',
    bgImageUrl: new URL('#/assets/images/launchpad/send-quick-feedback.png', import.meta.url).href,
    icon: 'MessageSquare',
  },
];

export interface QuickAccess {
  title: string;
  description?: string;
  route: string | { name: string };
  avatar?: string;
  avatarClass?: string;
  icon?: string;
  roles?: string[];
}

export const QUICK_ACCESS: QuickAccess[] = [
  {
    title: 'Daily Census',
    description: 'Summary of all completed transactions for the day',
    route: { name: 'billing-reports-daily-census' },
    icon: 'BarChart',
    roles: ['admin', 'superadmin'],
  },
  {
    title: 'Active Journeys',
    description: 'List of all patients currently inside your facility',
    route: { name: 'registration-active-journeys' },
    icon: 'Users',
    roles: [
      'admin',
      'superadmin',
      'clinic_manager',
      'admin_analyst',
      'frontdesk_head',
      'frontdesk',
      'frontdesk_encoder',
      'nurse_head',
      'nurse',
      'releasing',
      'dental_frontdesk',
    ],
  },
  {
    title: 'Patients List',
    description: 'Medical record database of all your patients',
    route: { name: 'emr-patients' },
    icon: 'FolderOpen',
    roles: [
      'admin',
      'superadmin',
      'clinic_manager',
      'admin_analyst',
      'medical_head',
      'nurse_head',
      'nurse',
      'doctor',
      'therapist',
      'dentist',
      'dental_custodian',
      'dental_frontdesk',
      'releasing',
    ],
  },
  {
    title: 'Transactions',
    description: 'List of all pending transactions for the day',
    route: { name: 'billing-active-transactions' },
    icon: 'CreditCard',
    roles: [
      'admin',
      'superadmin',
      'clinic_manager',
      'admin_analyst',
      'billing',
      'billing_encoder',
      'billing_head',
      'proofreader',
    ],
  },
  {
    title: 'Total Sales',
    description: 'Printable sales report grouped by payments',
    route: { name: 'billing-reports-total-sales' },
    icon: 'DollarSign',
    roles: [
      'admin',
      'superadmin',
      'clinic_manager',
      'admin_analyst',
      'billing',
      'billing_encoder',
      'billing_head',
      'proofreader',
    ],
  },
  {
    title: 'Settings',
    description: 'Configure DentaLemon to fit your dental practice operations',
    route: { name: 'home-settings' },
    icon: 'Settings',
    roles: ['admin', 'superadmin'],
  },
  {
    title: 'Registration Queue',
    description: 'View patients waiting in line',
    route: { name: 'registration-queues' },
    icon: 'ListOrdered',
    roles: [
      'admin',
      'superadmin',
      'clinic_manager',
      'admin_analyst',
      'frontdesk_head',
      'frontdesk',
      'frontdesk_encoder',
      'nurse_head',
      'nurse',
      'releasing',
      'dental_frontdesk',
    ],
  },
  {
    title: 'EMR Queue',
    description: 'View patients waiting in line',
    route: { name: 'emr-queues' },
    icon: 'Clipboard',
    roles: [
      'admin',
      'superadmin',
      'clinic_manager',
      'admin_analyst',
      'medical_head',
      'nurse_head',
      'nurse',
      'doctor',
      'therapist',
      'dentist',
      'dental_custodian',
      'dental_frontdesk',
      'releasing',
    ],
  },
  {
    title: 'Laboratory Queue',
    description: 'View patients waiting in line for laboratory tests',
    route: { name: 'lis-queues' },
    icon: 'Flask',
    modules: ['lis'],
    roles: [
      'admin',
      'superadmin',
      'frontdesk_head',
      'frontdesk',
    ],
  },
  {
    title: 'Imaging Queue',
    description: 'View patients waiting in line for imaging tests',
    route: { name: 'ris-queues' },
    icon: 'Image',
    modules: ['ris'],
    roles: [
      'admin',
      'superadmin',
      'frontdesk_head',
      'frontdesk',
    ],
  },
  {
    title: 'Laboratory Worklist',
    description: 'List of all laboratory test results',
    route: { name: 'lis-worklist' },
    icon: 'Microscope',
    modules: ['lis'],
    roles: [
      'admin',
      'superadmin',
      'frontdesk_head',
      'frontdesk',
    ],
  },
  {
    title: 'Imaging Worklist',
    description: 'List of all imaging test results',
    route: { name: 'ris-worklist' },
    icon: 'FileImage',
    modules: ['ris'],
    roles: [
      'admin',
      'superadmin',
      'frontdesk_head',
      'frontdesk',
    ],
  },
];

// export interface OnboardingTrackItem {
//   title: string
//   description?: string
//   status: 'completed' | 'in-progress' | 'pending'
// }

export interface OnboardingChecklistItem {
  title: string;
  description?: string;
  completed: boolean;
}

export interface OnboardingChecklistEntry {
  title: string;
  items: OnboardingChecklistItem[];
}

export const ONBOARDING_CHECKLIST: OnboardingChecklistEntry[] = [
  {
    title: 'General',
    items: [
      {
        title: 'Complete your facility profile',
        description:
          'Provide all essential details about your facility, including contact information, address, and business hours.',
        completed: false,
      },
      {
        title: 'Add your facility members',
        description:
          'Add and invite facility staff members to collaborate and streamline operations.',
        completed: true,
      },
    ],
  },
  {
    title: 'Inventory',
    items: [
      {
        title: 'Add inventory products',
        description: "Add and label your facility's inventory products for smoother customer flow.",
        completed: false,
      },
      {
        title: 'Add custom record fields',
        description: 'Create custom fields to capture specific information for customer records.',
        completed: false,
      },
    ],
  },
];
