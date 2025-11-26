<script setup lang="ts">
import { RouterView, useRouter, useRoute  } from 'vue-router';
import { Settings } from '@lfh/ui/layouts/settings';
import { useCurrentUser } from '@lfh/sdk/auth';
import { extractMenusFromRoutes } from '@lfh/ui/layouts/utils';
import footerUrl from '#/assets/images/dentalemon-footer.svg';
import {
  UserRoundCog,
  Lock,
  Hospital,
  Users,
  Settings as SettingsIcon,
  ClipboardPenLine,
  CalendarCheck,
  List,
  Tags,
  LayoutDashboard,
  RectangleEllipsis,
  Tablet,
  View,
  FileText,
  ScrollText,
  NotebookPen,
  BookOpen,
  Component,
  LayoutTemplate,
  Cog,
  AlignJustify,
  Banknote,
  DollarSign,
  CirclePercent,
  Receipt,
  Blocks,
  Pill,
  Box,
  TestTubes,
  Printer,
  CreditCard,
  Mail,
  Building2,
  Calendar,
  Monitor,
  Star,
  UserCheck,
  FileSignature,
  Shield,
  ScrollText as ScrollIcon,
  History,
  Briefcase,
  Stethoscope,
  GitBranch,
  Megaphone,
  FormInput,
  Ticket,
  Database,
  UserPlus,
  ShieldCheck,
  FileText as FileTextIcon,
  BarChart3,
} from 'lucide-vue-next';
import { useAppMeta } from '#/composables/app';
import { computed, watch } from 'vue';
import logoUrl from '#/assets/images/logo.svg';
import { useActiveFacilityLocalization } from '#/composables/facility';
import { useTerminologies } from '@lfh/ui/composables/terminologies';
import { useActiveOrganizationMembership } from '@lfh/sdk/organizations';
import { ClinicClosedBanner } from '@lfh/ui/components/organization/status';
import { useClinicAttendance } from '#/composables/attendance';

const { version: appVersion } = useAppMeta();

const router = useRouter();
const currentUser = useCurrentUser();
const onUserLogout = () => {
  router.replace({ name: 'signout' });
};

const onNavigate = (path: string | object | number) => {
  if (typeof path === 'number') {
    router.go(path);
    return;
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  router.push(path as any);
};

const activeMembership = useActiveOrganizationMembership();
const activeMembershipRolesMap = computed(
  () => new Map(activeMembership.value?.roles.map(r => [r.id, r]) || []),
);
const route = useRoute();
const activeRouteName = computed(() => route.name as string);
const routeConfig = {
  Clinic: {
    roles: ['admin', 'superadmin'],
  },
  Booking: {
    roles: ['admin', 'doctor'],
  },
  Partners: {
    roles: ['admin', 'superadmin'],
  },
  Registration: {
    roles: ['admin', 'superadmin', 'frontdesk_head'],
  },
  'Electronic Medical Records': {
    roles: ['admin', 'superadmin', 'frontdesk_head', 'nurse', 'nurse_head', 'doctor'],
  },
  Imaging: {
    roles: ['admin', 'superadmin', 'imaging_head'],
  },
  Laboratory: {
    roles: ['admin', 'superadmin', 'lab_head'],
  },
  PME: {
    roles: ['admin', 'superadmin', 'pme_head'],
  },
  Inventory: {
    roles: ['admin', 'superadmin', 'warehouse_head'],
  },
  Billing: {
    roles: ['admin', 'superadmin', 'billing_head'],
  },
};
const routes = computed(() =>
  router.options.routes.filter(r => {
    if (!r.meta?.navSettings) return false;
    const breadcrumbs = r.meta.navSettings?.breadcrumbs || [];
    const applicableKey = breadcrumbs
      .map((b, ind) => breadcrumbs.slice(0, ind + 1).join('/'))
      .find(rc => routeConfig[rc as keyof typeof routeConfig]);
    const applicable = applicableKey && routeConfig[applicableKey as keyof typeof routeConfig];
    // no applicable restriction
    if (!applicable) return true;

    // roles checker
    const roles = applicable.roles || [];
    if (roles.length && !roles.some(r => activeMembershipRolesMap.value.has(r))) return false;

    return true;
  }),
);
const activePath = computed(() => route.path);
const menus = computed(() =>
  extractMenusFromRoutes(routes.value, {
    metaKey: 'navSettings',
    icons: {
      // accounts
      Profile: UserRoundCog,
      'Login and Security': Lock,
      'Personal Information': UserRoundCog,

      // clinic
      General: Hospital,
      'Clinic Status': Hospital,
      Members: Users,
      Details: Hospital,
      Branches: GitBranch,

      // partners
      Partners: Briefcase,
      HMO: Shield,
      Company: Building2,
      'Diagnostic Center': Stethoscope,
      Government: Building2,
      'Service Providers': UserCheck,
      
      // email/providers
      Email: Mail,
      'Email Providers': Mail,
      Providers: Mail,

      // booking
      Setup: SettingsIcon,
      'Event Types': ClipboardPenLine,
      Availabilities: CalendarCheck,
      Schedules: Calendar,

      // registration
      Registration: ClipboardPenLine,
      Queues: List,
      'Patient Tags': Tags,
      'Dashboard Items': LayoutDashboard,
      'Patient Form Fields': RectangleEllipsis,
      'Patient Kiosk': Tablet,
      'New Patient Fields': FormInput,
      'Followup Patient Fields': FormInput,
      'Queue Board': Monitor,
      'Marquee Banner': Megaphone,

      // emr
      'Medical Records': FileText,
      'Advanced Configuration': SettingsIcon,
      Views: View,
      Forms: Tablet,
      'Form Templates': LayoutTemplate,
      'Medicines and Subscriptions': Pill,
      'Dental Statuses': FileText,
      Patients: Users,
      'Archived Patients': Database,
      Medicines: Pill,
      'Prescription Configuration': FileText,
      Favorites: Star,
      Terminologies: BookOpen,
      'Classic View': ScrollText,
      'Soap View': FileText,
      Professions: Briefcase,
      History,

      // diagnostics - laboratory
      Laboratory: TestTubes,
      'Test Directory': BookOpen,
      Sections: Component,
      'Laboratory Packages': Box,
      'Report Templates': LayoutTemplate,
      'Control Id Configuration': Cog,
      Analyzers: TestTubes,
      'Specimen Report Recipients': Users,
      'Specimen Id Configuration': Cog,

      // diagnostics - imaging
      Imaging: Monitor,
      'Printing Configuration': Printer,
      'Imaging Packages': Box,
      'Print Headers': Printer,

      // pme
      PME: Stethoscope,

      // billing
      Billing: DollarSign,
      Services: AlignJustify,
      Configuration: SettingsIcon,
      Payments: Banknote,
      'Payment Methods': CreditCard,
      Taxes: DollarSign,
      'Tax Types': DollarSign,
      'Withholding Taxes': Receipt,
      Discounts: CirclePercent,
      'GC (Discount)': Ticket,
      'GC (Credit)': CreditCard,
      Accreditations: Receipt,
      'BIR accreditation': Receipt,
      'BIR terminals': Monitor,
      Promos: Star,

      // inventory
      Inventory: Box,
      Suppliers: Users,
      'Adjustment Reasons': NotebookPen,
      'Stock Rooms': Blocks,
      'Product Types': Box,

      // philhealth
      Philhealth: ShieldCheck,

      // agreements
      Agreements: FileSignature,
      'Terms of Service': FileSignature,
      'Privacy Policy': Shield,
      'Privacy Notice': Shield,
      'Business Associate Agreement': Briefcase,
    },
  }),
);

// support terminologies
const { data: terminologies } = useActiveFacilityLocalization();
const { setTerminologies } = useTerminologies();
watch(
  terminologies,
  value => {
    if (!value) return;
    setTerminologies(value);
  },
  { immediate: true },
);

// clinic status
const { isClinicOpen } = useClinicAttendance();
const onOpenSettings = () => {
  router.push({ name: 'settings-facility-status' });
};
</script>

<template>
  <Settings
    :app-version
    :menus
    :active-path
    :active-route-name
    :on-navigate
    :user="currentUser"
    :on-user-logout
    :logo-url="logoUrl"
    :footer-image-url="footerUrl"
  >
    <!-- Clinic closed banner -->
    <ClinicClosedBanner 
      v-if="!isClinicOpen" 
      :on-open-settings="onOpenSettings" 
    />

    <RouterView />
  </Settings>
</template>
