import VueGtag from 'vue-gtag-next';
import type { BootFn } from './types';

const boot: BootFn = ({ app, router }) => {
  const GA4_MEASUREMENT_ID = import.meta.env.VITE_GA4_MEASUREMENT_ID;

  if (!GA4_MEASUREMENT_ID) {
    console.warn('Google Analytics 4 Measurement ID is not set');
    return;
  }

  console.info(`Google Analytics 4 Measurement ID: ${GA4_MEASUREMENT_ID}`);

  app.use(VueGtag, {
    property: {
      id: GA4_MEASUREMENT_ID,
    },
    config: {
      app_name: 'DentaLemon',
      send_page_view: true,
    },
    useDebugger: import.meta.env.DEV,
  }, router);
};

export default boot;