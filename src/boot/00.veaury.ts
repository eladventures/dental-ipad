import { createRoot } from 'react-dom/client'
import { setVeauryOptions } from 'veaury'
import { defineBoot } from './types'

export default defineBoot(function boot() {
  // Configure veaury to use React 19's createRoot API
  // This must be configured before any React components are mounted
  setVeauryOptions({
    react: {
      createRoot
    }
  })
})
