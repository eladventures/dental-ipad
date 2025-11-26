import React from 'react'
import { AuthUIProvider } from '@daveyplate/better-auth-ui'
import { authClient } from '../services/auth'

interface AuthProviderProps {
  children: React.ReactNode
  navigate?: (path: string) => void
  replace?: (path: string) => void
  callbackURL?: string
  baseURL?: string
  locale?: string
  social?: { providers: string[] }
  onSessionChange?: (session: any) => void
}

export function AuthProvider({
  children,
  navigate,
  replace,
  callbackURL,
  baseURL,
  locale = 'en-US',
  social,
  onSessionChange
}: AuthProviderProps) {
  // Calculate default URLs from current origin
  const defaultURL = globalThis.location.origin

  // Default navigation functions
  const defaultNavigate = (path: string) => {
    console.log('[AuthProvider] Navigating to:', path)
    window.location.href = path
  }

  const defaultReplace = (path: string) => {
    console.log('[AuthProvider] Replacing to:', path)
    window.location.replace(path)
  }

  const defaultOnSessionChange = (session: any) => {
    console.log('[AuthProvider] Session changed:', session)
    // SDK will automatically sync with Better Auth session via getUserFromSession option
  }

  return (
    <AuthUIProvider
      authClient={authClient}
      persistClient={false}
      navigate={navigate || defaultNavigate}
      replace={replace || defaultReplace}
      callbackURL={callbackURL || defaultURL}
      baseURL={baseURL || defaultURL}
      locale={locale}
      social={social}
      onSessionChange={onSessionChange || defaultOnSessionChange}
      emailVerification
      credentials
      apiKey
      magicLink
      passkey
      twoFactor={["totp"]}
    >
      {children}
    </AuthUIProvider>
  )
}
