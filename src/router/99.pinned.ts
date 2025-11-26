export default [
  {
    path: '/home/patients',
    name: 'home-patients',
    redirect: { name: 'emr-patients' },
    meta: {
      nav: {
        title: 'Patients',
      },
    },
  },
  {
    path: '/home/dashboard',
    name: 'home-dashboard',
    redirect: { name: 'facility-dashboard' },
    meta: {
      // Temporarily commented out to hide from navigation
      // nav: {
      //   title: 'Dashboard',
      // },
    },
  },
  {
    path: '/home/settings',
    name: 'home-settings',
    redirect: { name: 'settings-accounts-profile' },
    meta: {
      nav: {
        title: 'Settings',
      },
    },
  },
];
