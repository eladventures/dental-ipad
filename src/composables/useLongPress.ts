import { ref, onUnmounted } from 'vue';

export interface UseLongPressOptions {
  /** Delay in milliseconds before long-press triggers (default: 500) */
  delay?: number;
  /** Callback when long-press is triggered */
  onLongPress: () => void;
  /** Callback when quick tap is detected (optional) */
  onTap?: () => void;
  /** Disable long-press detection */
  disabled?: boolean;
}

export interface UseLongPressReturn {
  /** Bind to pointerdown event */
  onPointerDown: (e: PointerEvent) => void;
  /** Bind to pointerup event */
  onPointerUp: (e: PointerEvent) => void;
  /** Bind to pointerleave event */
  onPointerLeave: (e: PointerEvent) => void;
  /** Bind to pointercancel event */
  onPointerCancel: (e: PointerEvent) => void;
  /** Whether currently pressing */
  isPressing: ReturnType<typeof ref<boolean>>;
  /** Whether long-press was triggered */
  isLongPressed: ReturnType<typeof ref<boolean>>;
}

/**
 * Composable for detecting long-press (touch hold) gestures.
 * Works with both mouse (desktop) and touch (mobile/tablet) events.
 *
 * @example
 * ```vue
 * <script setup>
 * const { onPointerDown, onPointerUp, onPointerLeave, onPointerCancel, isPressing } = useLongPress({
 *   delay: 500,
 *   onLongPress: () => console.log('Long pressed!'),
 *   onTap: () => console.log('Quick tap!')
 * });
 * </script>
 *
 * <template>
 *   <div
 *     @pointerdown="onPointerDown"
 *     @pointerup="onPointerUp"
 *     @pointerleave="onPointerLeave"
 *     @pointercancel="onPointerCancel"
 *     :class="{ 'scale-98': isPressing }"
 *   >
 *     Press and hold me
 *   </div>
 * </template>
 * ```
 */
export function useLongPress(options: UseLongPressOptions): UseLongPressReturn {
  const { delay = 500, onLongPress, onTap, disabled = false } = options;

  let timer: ReturnType<typeof setTimeout> | null = null;
  const isPressing = ref(false);
  const isLongPressed = ref(false);

  const clearTimer = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (disabled) return;

    // Prevent context menu on long-press (especially on mobile)
    e.preventDefault();

    isPressing.value = true;
    isLongPressed.value = false;

    timer = setTimeout(() => {
      isLongPressed.value = true;
      timer = null;

      // Provide haptic feedback if available
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }

      onLongPress();
    }, delay);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (disabled) return;

    const wasLongPressed = isLongPressed.value;
    const wasTimer = timer !== null;

    clearTimer();
    isPressing.value = false;

    // If timer was still running (not triggered), it's a quick tap
    if (wasTimer && !wasLongPressed && onTap) {
      onTap();
    }
  };

  const onPointerLeave = (_e: PointerEvent) => {
    // Cancel on pointer leave to prevent accidental triggers
    clearTimer();
    isPressing.value = false;
    isLongPressed.value = false;
  };

  const onPointerCancel = (_e: PointerEvent) => {
    // Cancel on pointer cancel (e.g., scroll started)
    clearTimer();
    isPressing.value = false;
    isLongPressed.value = false;
  };

  // Cleanup on unmount
  onUnmounted(() => {
    clearTimer();
  });

  return {
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
    isPressing,
    isLongPressed,
  };
}

export default useLongPress;
