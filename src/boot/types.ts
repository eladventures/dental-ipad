import type { Router } from 'vue-router';
import type { App } from 'vue';

export interface BootFnCtx {
  app: App;
  router: Router;
}

export type BootFn = (ctx: BootFnCtx) => Promise<void> | void;

export function defineBoot(fn: BootFn) {
  return fn;
}
