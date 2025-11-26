import { useIdle } from '@vueuse/core';
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';

export function useIdleTimer() {
  const router = useRouter();
  const { idle: isIdle } = useIdle(900000); // 15 minutes
  const { idle: warningIdle } = useIdle(840000); // 14 minutes
  const showWarning = ref(false);

  watch(warningIdle, (idle) => {
    if (idle) showWarning.value = true;
  });

  watch(isIdle, (idle) => {
    if (idle) logout();
  });

  function continueSession() {
    showWarning.value = false;
  }

  function logout() {
    localStorage.removeItem('jwt_token');
    router.push('/login');
  }

  return { showWarning, continueSession, logout };
}
