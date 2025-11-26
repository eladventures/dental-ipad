<script setup lang="ts">
import PatientCentricSidebar from '#/pages/emr/PatientCentricSidebar.vue';
import logoUrl from '#/assets/images/logo.svg';
import footerUrl from '#/assets/images/dentalemon-footer.svg';
import { RouterView, useRouter , useRoute  } from 'vue-router';
import { Dashboard } from '@lfh/ui/layouts/dashboard';
import { Button } from '@lfh/ui/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@lfh/ui/components/ui/tooltip';
import { useCurrentUser } from '@lfh/sdk/auth';
import {
  useActiveOrganization,
  useActiveOrganizationCandidates,
  useActiveOrganizationMembership,
} from '@lfh/sdk/organizations';
import { extractMenusFromRoutes } from '@lfh/ui/layouts/utils';
import {
  House,
  Users,
  UserCheck,
  UserPlus,
  Settings,
  CalendarCheck,
  CalendarHeart,
  ClipboardPenLine,
  BookOpenText,
  DollarSign,
  Stethoscope,
  FileHeart,
  Pill,
  Box,
  LayoutDashboard,
  ChartColumnIncreasing,
  Bell,
  BookAudio,
  Activity,
  FolderOpen,
  CircleHelp,
  Computer,
  Receipt,
  CreditCard,
  BarChart3,
  Shield,
  ShieldCheck,
  FileCheck,
  ScanLine,
  FlaskConical,
  ExternalLink,
} from 'lucide-vue-next';
import { useAppMeta } from '#/composables/app';
import { computed, watch } from 'vue';
import { openUrl } from '@lfh/sdk/core';
import { useNotificationsTailed } from '@lfh/sdk/notifications';
import { toast } from '@lfh/ui/components/data/toast';
import { Badge } from '@lfh/ui/components/ui/badge';
import { usePatientCentric } from '#/composables/pxcentric';
import { useSupportChat } from '@lfh/sdk/support';
import { useActiveFacilityLocalization } from '#/composables/facility';
import { useTerminologies } from '@lfh/ui/composables/terminologies';
import { useModuleSubscriptionAccess } from '#/composables/subscription';
import { ClinicClosedBanner } from '@lfh/ui/components/organization/status';
import { useClinicAttendance } from '#/composables/attendance';

const { version: appVersion, links: appLinks } = useAppMeta();

const router = useRouter();
const currentUser = useCurrentUser();
const onUserLogout = () => {
  router.replace({ name: 'signout' });
};

const activeOrganization = useActiveOrganization();
const {
  listItems: listOrgs,
  search: orgSearch,
  // listing: activeOrganizationChooserLoading,
  items: orgItems,
  setActive: setActiveOrg,
} = useActiveOrganizationCandidates();
const onOrgSwitch = async org => {
  await setActiveOrg(org);
};
listOrgs();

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
const routeConfig = {
  'Outpatient/Registration': {
    modules: ['registration'],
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
      'lab_head',
      'imaging_head',
      'dental_frontdesk',
      'radiologic_tech',
      'ultrasound_tech',
      'med_tech',
      'pme_head',
    ],
  },
  'Outpatient/EMR': {
    modules: ['medicalRecords'],
    roles: [
      'admin',
      'superadmin',
      'clinic_manager',
      'admin_analyst',
      'medical_head',
      'nurse_head',
      'nurse',
      'doctor',
      'doctor_pathologist',
      'doctor_radiologist',
      'doctor_sonologist',
      'doctor_cardiologist',
      'doctor_pme',
      'therapist',
      'dentist',
      'dental_custodian',
      'dental_frontdesk',
      'releasing',
    ],
  },
  'Outpatient/Booking': {
    modules: ['onlineBooking'],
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
    ],
  },
  'Outpatient/Billing': {
    modules: ['billing'],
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
  'Departments/Imaging': {
    modules: ['ris'],
    roles: [
      'admin',
      'superadmin',
      'imaging_tech',
      'imaging_qc',
      'imaging_head',
      'doctor_radiologist',
      'doctor_sonologist',
      'doctor_cardiologist',
      'ultrasound_tech',
      'radiologic_tech',
      'frontdesk_head',
      'frontdesk',
      'doctor_pme',
      'pme_head',
      'pme_staff',
    ],
  },
  'Departments/Laboratory': {
    modules: ['lis'],
    roles: [
      'admin',
      'superadmin',
      'lab_tech',
      'lab_qc',
      'lab_head',
      'med_tech',
      'doctor_pathologist',
      'frontdesk_head',
      'frontdesk',
      'doctor_pme',
      'pme_head',
      'pme_staff',
    ],
  },
  'Departments/PME': {
    modules: ['pme'],
    roles: [
      'admin',
      'superadmin',
      'pme_head',
      'pme_evaluator',
      'pme_staff',
      'doctor_pme',
      'nurse',
      'nurse_head',
      'therapist',
      'frontdesk',
    ],
  },
  'Departments/Inventory': {
    modules: ['inventory'],
    roles: [
      'admin',
      'superadmin',
      'warehouse',
      'warehouse_manager',
      'warehouse_head',
      'admin_analyst',
      'proofreader',
      'dental_custodian',
    ],
  },
  'Departments/Pharmacy': {
    modules: ['pharmacy'],
    roles: [
      'admin',
      'superadmin',
      'pharmacy_head',
      'pharmacy_custodian',
      'pharmacist',
      'billing',
      'billing_head',
      'billing_encoder',
      'admin_analyst',
      'proofreader',
    ],
  },
  'Departments/Procedures': {
    modules: ['procedures'],
    roles: [
      'admin',
      'superadmin',
      'clinic_manager',
      'admin_analyst',
      'medical_head',
      'nurse_head',
      'nurse',
      'doctor',
      'doctor_pathologist',
      'doctor_radiologist',
      'doctor_sonologist',
      'doctor_cardiologist',
      'doctor_pme',
      'therapist',
      'dentist',
      'frontdesk_head',
      'frontdesk',
      'pme_head',
      'pme_staff',
    ],
  },
  'Departments/Insurance': {
    modules: ['insurance'],
    roles: [
      'admin',
      'superadmin',
      'clinic_manager',
      'admin_analyst',
      'billing',
      'billing_head',
      'billing_encoder',
      'proofreader',
      'frontdesk_head',
      'frontdesk',
      'medical_head',
      'doctor',
      'nurse_head',
      'nurse',
    ],
  },
};
const routes = computed(() =>
  router.options.routes.filter(r => {
    if (!r.meta?.nav) return false;
    const breadcrumbs = r.meta.nav?.breadcrumbs || [];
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
const activeRouteName = computed(() => route.name as string);
const menus = computed(() =>
  extractMenusFromRoutes(routes.value, {
    metaKey: 'nav',
    icons: {
      Home: House,
      Notifications: Bell,
      Patients: UserCheck,
      Settings,
      Booking: CalendarCheck,
      Registration: UserPlus,
      EMR: FileHeart,
      Billing: DollarSign,
      Laboratory: FlaskConical,
      Imaging: ScanLine,
      PME: CalendarHeart,
      Pharmacy: Pill,
      Inventory: Box,
      Dashboard: ChartColumnIncreasing,
      HR: Users,
      Philhealth: BookOpenText,
      Procedures: Activity,
      'Point of Sale': Computer,
      'Expense List': Receipt,
      Credits: CreditCard,
      Reports: BarChart3,
      'Sales & Revenue': BarChart3,
      Transactions: Receipt,
      'Billing Reports': BarChart3,
      'Accounts Receivables': Receipt,
      Adjustments: Receipt,
      Products: Box,
      'Customer List': Users,
      Insurance: ShieldCheck,
      LOAs: FileCheck,
    },
  }),
);

// patient centric
const { toggleOpen: toggleSidebarRightOpen } = usePatientCentric();

const userActions = computed(() =>
  [
    appLinks.value.myAccounts && {
      name: 'licenses',
      label: 'Licenses',
      icon: CreditCard,
      priority: 'primary',
      handler: () => {
        openUrl(appLinks.value.myAccounts);
      },
    },
  ].filter(Boolean),
);

// notifs
const { totalUnread: notifsTotalUnread } = useNotificationsTailed({
  pageSize: 20,
  onNewNotifications: notifs =>
    notifs
      .filter(n => !n.read)
      .slice(0, 5)
      .forEach(notif => {
        toast.info(notif.title, {
          description: notif.body,
          duration: 3000,
          closeButton: true,
          position: 'top-right',
        });
      }),
});
const onClickNotif = () => {
  router.push({ name: 'home-inbox' });
};

// support
const { toggleOpen: toggleSupportChat } = useSupportChat();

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
  <Dashboard
    v-model:org-search="orgSearch"
    :app-version
    :menus
    :active-path
    :active-route-name
    :on-navigate
    :user="currentUser"
    :user-actions="userActions"
    :on-user-logout
    :org="activeOrganization"
    :org-items
    :on-org-switch
    :logo-url="logoUrl"
    :footer-image-url="footerUrl"
  >
    <template #header-actions>
      <div class="flex shrink gap-3">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button size="icon" variant="ghost" class="relative" @click="onClickNotif">
                <Bell :size="18" />
                <Badge
                  class="absolute top-0 right-0 rounded-full translate-x-1.5 -translate-y-1.5 py-0 px-1"
                >
                  {{ notifsTotalUnread }}
                </Badge>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Notifications</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button size="icon" variant="ghost" @click="toggleSidebarRightOpen()">
                <FolderOpen :size="18" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Patient Records</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button size="icon" variant="ghost" @click="toggleSupportChat(true)">
                <CircleHelp :size="18" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Help</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </template>

    <template #sidebar-right>
      <PatientCentricSidebar />
    </template>

    <!-- Clinic closed banner -->
    <ClinicClosedBanner 
      v-if="!isClinicOpen" 
      :on-open-settings="onOpenSettings" 
    />

    <!-- content -->
    <RouterView />
  </Dashboard>
</template>
