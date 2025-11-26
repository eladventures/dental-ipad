export default [
  {
    path: '/hr/staff-attendance',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Staff Attendance',
      nav: {
        breadcrumbs: ['Modules', 'HR'],
      },
    },
    children: [
      {
        path: '',
        name: 'hr-staff-attendance',
        component: () => import('#/pages/hr/StaffAttendance.vue'),
      },
    ],
  },
  {
    path: '/hr/my-attendance',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'My Attendance',
      nav: {
        breadcrumbs: ['Modules', 'HR'],
      },
    },
    children: [
      {
        path: '',
        name: 'hr-my-attendance',
        component: () => import('#/pages/hr/MyAttendance.vue'),
      },
    ],
  },
  {
    path: '/hr/clock-in-out',
    component: () => import('#/layouts/Dashboard.vue'),
    meta: {
      requiresAuth: true,
      requiresActiveOrganization: true,
      title: 'Clock In/Out',
      nav: {
        breadcrumbs: ['Modules', 'HR'],
      },
    },
    children: [
      {
        path: '',
        name: 'hr-clock-in-out',
        component: () => import('#/pages/hr/ClockInOut.vue'),
      },
    ],
  },
];
