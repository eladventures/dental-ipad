/**
 * This is a helper function to use assets in your Vue components.
 * so that you can still use the assets aliased with '#/' in your Vue components' props
 * e.g.
 * ```vue
 * <script setup lang="ts">
 * import { useAsset } from '#/assets';
 * import { Image } from '@lfh/ui/components/data/image';
 * </script>
 *
 * <template>
 *  <Image :src="useAsset('#/assets/images/logo.png')" alt="My Logo" />
 * </template>
 * ```
 *
 * or in composables
 * e.g.
 * ```typescript
 * import router from '#/router';
 * import { useAsset } from '#/assets';
 * import { createUtilityPages } from '@lfh/ui/blocks/utils';
 *
 * export function useComposable () {
 *   createUtilityPages({
 *      router,
 *      pages: {
 *        landing: {
 *          props: {
 *            logoUrl: useAsset('#/assets/images/logo.svg')
 *          }
 *        }
 *      }
 *   })
 * }
 * ```
 */
export function useAsset(path: string) {
  // Remove the leading '#/' if present
  const assetPath = path.replace(/^#\//, '/src/');

  // Use Vite's dynamic import.meta.url feature
  const assets = import.meta.glob('/src/assets/**/*', {
    eager: true,
    import: 'default',
  });

  return assets[assetPath] || path;
}
