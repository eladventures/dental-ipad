import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { setupAuthGuards, setupAuthInterceptor } from './guards';

// routes list
const routes: RouteRecordRaw[] = [];

// autoload routes from modules
const bootfns = import.meta.glob<{ default: RouteRecordRaw[] }>(['./*.ts', '!./index.ts', '!./guards.ts'], {
  eager: true,
});
for (const [, routesconf] of Object.entries(bootfns)) {
  const routesarr = routesconf.default;
  if (!Array.isArray(routesarr)) continue;
  routes.push(...routesarr);
}

// build router
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Setup authentication guards
// TODO: Temporarily disabled for UI testing without backend
// setupAuthGuards(router);
// setupAuthInterceptor(router);

export default router;
