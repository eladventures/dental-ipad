import type { Router } from 'vue-router';

/**
 * Setup authentication route guards
 */
export function setupAuthGuards(router: Router) {
  router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('jwt_token');
    const isAuthenticated = !!token;

    // Public routes that don't require authentication
    const publicRoutes = ['/login', '/forgot-password', '/auth'];
    const isPublicRoute = publicRoutes.some(route => to.path.startsWith(route));

    // Check if route requires authentication (default: true unless explicitly false)
    const requiresAuth = to.meta.requiresAuth !== false;

    if (requiresAuth && !isAuthenticated && !isPublicRoute) {
      // Redirect to login, save intended route
      next({
        path: '/login',
        query: { redirect: to.fullPath },
      });
    } else if (isAuthenticated && to.path === '/login') {
      // Already authenticated, redirect to home
      next('/');
    } else {
      // Allow navigation
      next();
    }
  });
}

/**
 * Setup API response interceptor for 401 errors
 * Note: This would typically be set up with axios or the SDK client
 */
export function setupAuthInterceptor(router: Router) {
  // TODO: Integrate with actual SDK client when available
  // The interceptor should:
  // 1. Catch 401 responses
  // 2. Attempt to refresh token using useAuth().refreshToken()
  // 3. If refresh succeeds, retry the original request
  // 4. If refresh fails, clear tokens and redirect to login

  // Example implementation:
  /*
  import { sdk } from '@lfh/sdk';
  import { useAuth } from '@/composables/useAuth';

  let isRefreshing = false;
  let failedQueue: any[] = [];

  const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach(prom => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token);
      }
    });
    failedQueue = [];
  };

  sdk.client.interceptors.response.use(
    response => response,
    async error => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          // Queue this request while refresh is in progress
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          }).then(token => {
            originalRequest.headers['Authorization'] = 'Bearer ' + token;
            return sdk.client(originalRequest);
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        const { refreshToken } = useAuth();
        const refreshed = await refreshToken();

        if (refreshed) {
          // Refresh succeeded, retry original request
          const newToken = localStorage.getItem('jwt_token');
          originalRequest.headers['Authorization'] = 'Bearer ' + newToken;
          processQueue(null, newToken);
          isRefreshing = false;
          return sdk.client(originalRequest);
        } else {
          // Refresh failed, clear queue and redirect to login
          processQueue(error, null);
          isRefreshing = false;
          localStorage.removeItem('jwt_token');
          localStorage.removeItem('refresh_token');
          router.push('/login');
          // toast.error('Your session has expired. Please log in again.');
          return Promise.reject(error);
        }
      }

      return Promise.reject(error);
    }
  );
  */
}
