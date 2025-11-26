import '#/styles/main.css';
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import type { BootFn } from './boot/types';

import App from '#/App.vue';
import router from '#/router';

// create app
const app = createApp(App);

Promise.resolve().then(async () => {
  // process boot files
  const bootfns = import.meta.glob<{ default: BootFn }>('./boot/*.ts', { eager: true });
  for (const [, bootmod] of Object.entries(bootfns)) {
    const bootfn = bootmod.default;
    if (typeof bootfn !== 'function') continue;
    try {
      await bootfn({ app, router });
    } catch (error) {
      console.error('Boot file error:', error);
    }
  }

  // start app
  app.use(createPinia());
  app.use(router);
  app.mount('#app');
});
