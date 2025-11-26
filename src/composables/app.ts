import { toRef } from '@vueuse/core';

export function useAppMeta() {
  const name = toRef(() => import.meta.env.VITE_APP_NAME);
  const version = toRef(() => import.meta.env.VITE_APP_VERSION);
  const apiUrl = toRef(() => import.meta.env.VITE_API_URL);
  const calcomOriginUrl = toRef(() => import.meta.env.VITE_CALCOM_ORIGIN_URL);
  const intercomAppId = toRef(() => import.meta.env.VITE_APP_INTERCOM_APP_ID);
  const featureFlags = toRef(() => {
    const flagsRaw = (import.meta.env.VITE_FEATURE_FLAGS as string) || '';
    return flagsRaw
      .split(',')
      .map(flag => flag.trim())
      .filter(Boolean)
      .reduce((acc, flag) => ({ ...acc, [flag.toLowerCase()]: true }), {});
  });
  const links = toRef(() => ({
    supportPage: import.meta.env.VITE_APP_LINK_SUPPORT_PAGE || '',
    privacyPolicy: import.meta.env.VITE_APP_LINK_PRIVACY_POLICY || '',
    termsOfUse: import.meta.env.VITE_APP_LINK_TERMS_OF_USE || '',
    tutorialsPage: import.meta.env.VITE_APP_LINK_TUTORIALS_PAGE || '',
    pxJourney: import.meta.env.VITE_APP_LINK_PX_JOURNEY || '',
    checkoutRedirectUrl: import.meta.env.VITE_APP_LINK_CHECKOUT_REDIRECT_URL || '',
    myAccounts: import.meta.env.VITE_APP_LINK_MY_ACCOUNTS || '',
  }));

  return {
    name,
    version,
    apiUrl,
    calcomOriginUrl,
    intercomAppId,
    featureFlags,
    links,
  };
}
