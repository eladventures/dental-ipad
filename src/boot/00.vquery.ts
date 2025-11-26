import { VueQueryPlugin } from '@tanstack/vue-query';
import { defineBoot } from './types';

export default defineBoot(function boot({ app }) {
  app.use(VueQueryPlugin);
});
