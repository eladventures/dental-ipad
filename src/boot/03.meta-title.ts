import { defineBoot } from './types';

export default defineBoot(function boot({ router }) {

  // Update document title after each navigation
  router.afterEach((to) => {
    // Try to get title from the current route's meta
    let routeTitle = to.meta.title as string | undefined;
    
    // If current route doesn't have a title, try to get it from parent routes
    if (!routeTitle && to.matched.length > 0) {
      // Search through matched routes from most specific to least specific
      for (let i = to.matched.length - 1; i >= 0; i--) {
        const matchedRoute = to.matched[i];
        if (matchedRoute.meta?.title) {
          routeTitle = matchedRoute.meta.title as string;
          break;
        }
      }
    }
    
    // If still no title, try to generate one from route name
    if (!routeTitle && to.name) {
      // Convert route name like 'billing-pos-transaction-workspace' to 'Billing Pos Transaction Workspace'
      routeTitle = String(to.name)
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }
    
    // Build the full title
    const baseAppName = 'DentaLemon';
    const fullTitle = routeTitle 
      ? `${routeTitle.toUpperCase()} - ${baseAppName}`
      : baseAppName;
    
    // Update the document title
    document.title = fullTitle;
  });
});