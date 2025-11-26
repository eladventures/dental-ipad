declare module 'veaury/vite' {
  import type { Plugin } from 'vite'

  interface VeauryOptions {
    type: 'vue' | 'react'
  }

  function veauryVitePlugins(options: VeauryOptions): Plugin[]

  export default veauryVitePlugins
}
