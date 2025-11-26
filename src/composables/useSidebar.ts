import { ref, computed } from 'vue';
import { createGlobalState, useEventListener, useLocalStorage } from '@vueuse/core';

export const SIDEBAR_WIDTH_EXPANDED = '280px';
export const SIDEBAR_WIDTH_COLLAPSED = '64px';
export const SIDEBAR_STORAGE_KEY = 'dentalemon-sidebar-collapsed';

/**
 * Global sidebar state management
 * Uses localStorage for persistence across sessions
 */
export const useSidebarState = createGlobalState(() => {
  const isCollapsed = useLocalStorage(SIDEBAR_STORAGE_KEY, false);
  const isMobileOpen = ref(false);

  const state = computed(() => isCollapsed.value ? 'collapsed' : 'expanded');

  const sidebarWidth = computed(() =>
    isCollapsed.value ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED
  );

  const toggleCollapse = () => {
    isCollapsed.value = !isCollapsed.value;
  };

  const setCollapsed = (value: boolean) => {
    isCollapsed.value = value;
  };

  const toggleMobile = () => {
    isMobileOpen.value = !isMobileOpen.value;
  };

  const openMobile = () => {
    isMobileOpen.value = true;
  };

  const closeMobile = () => {
    isMobileOpen.value = false;
  };

  return {
    isCollapsed,
    isMobileOpen,
    state,
    sidebarWidth,
    toggleCollapse,
    setCollapsed,
    toggleMobile,
    openMobile,
    closeMobile,
  };
});

/**
 * Keyboard shortcut handler for sidebar toggle (Ctrl/Cmd + B)
 * Call this in layout components to enable the shortcut
 */
export function useSidebarKeyboardShortcut() {
  const { toggleCollapse } = useSidebarState();

  useEventListener('keydown', (event: KeyboardEvent) => {
    // Ctrl+B (Windows/Linux) or Cmd+B (Mac)
    if (event.key === 'b' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      toggleCollapse();
    }
  });
}
