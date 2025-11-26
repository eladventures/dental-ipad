import React, { useEffect, useState } from 'react'
import { AuthView as BetterAuthView } from '@daveyplate/better-auth-ui'
import { Toaster } from 'sonner'
import { Logo } from './components/Logo'
import { AuthProvider } from './components/AuthProvider'
import packageJson from '../../package.json'

interface AuthViewProps {
  authView: string
  redirectTo?: string
  sdk: any
  navigate: (path: string) => void
  replace: (path: string) => void
}

export function AuthView({ authView, redirectTo, sdk, navigate, replace }: AuthViewProps) {
  console.log('[AuthView] Component rendered with authView:', authView)
  console.log('[AuthView] window.location.pathname:', window.location.pathname)

  // Extract view from URL if authView is undefined
  const viewFromUrl = window.location.pathname.replace('/auth/', '') || 'sign-in'
  const initialView = authView || viewFromUrl

  console.log('[AuthView] Using initialView:', initialView)

  // Force re-render when authView changes by using state
  const [currentView, setCurrentView] = useState(initialView)

  useEffect(() => {
    console.log('[AuthView] authView prop changed to:', authView)
    const newView = authView || viewFromUrl
    console.log('[AuthView] Setting currentView to:', newView)
    setCurrentView(newView)
  }, [authView, viewFromUrl])

  // Define headers for known auth paths
  const authHeaders: Record<string, { title: string; subtitle: string }> = {
    'sign-in': {
      title: 'Welcome back',
      subtitle: 'Sign in to your DentaLemon account'
    },
    'sign-up': {
      title: 'Create an account',
      subtitle: 'Join DentaLemon today'
    },
    'forgot-password': {
      title: 'Reset your password',
      subtitle: "We'll send you a reset link"
    },
    'verify-email': {
      title: 'Verify your email',
      subtitle: 'Check your inbox for the verification link'
    },
    'two-factor': {
      title: 'Two-factor authentication',
      subtitle: 'Enter your verification code'
    }
  }

  // Get header content for current auth view
  const headerContent = authHeaders[currentView]

  return (
    <AuthProvider
      navigate={navigate}
      replace={replace}
      social={{
        providers: ["google"]
      }}
    >
      <Toaster position="top-right" richColors closeButton />
      <main className="h-screen overflow-y-auto flex items-center justify-center bg-slate-50 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full mx-auto">
          {headerContent && (
            <div className="text-center mb-6">
              <div className="flex justify-center mb-3">
                <Logo />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">{headerContent.title}</h1>
              <p className="text-gray-600 mt-2">{headerContent.subtitle}</p>
            </div>
          )}
          <style>{`
            /* Left-align card header, description and form labels */
            .max-w-md [role="dialog"] > div > h2,
            .max-w-md [role="dialog"] > div > p,
            .max-w-md form h2,
            .max-w-md form p {
              text-align: left !important;
            }

            /* Left-align form labels specifically */
            .max-w-md [role="dialog"] label,
            .max-w-md form label,
            .max-w-md [data-slot="label"],
            .max-w-md [data-slot="form-label"] {
              text-align: left !important;
              justify-content: flex-start !important;
            }

            /* Ensure password input container stays relative positioned */
            .max-w-md .relative {
              position: relative !important;
            }

            /* Ensure password toggle button stays absolutely positioned on the right */
            .max-w-md .relative > button.absolute {
              position: absolute !important;
              right: 0 !important;
            }

            /* Fix Better Auth UI social provider icon sizing - target only social provider buttons */
            .max-w-md button[class*="continueWith"] svg,
            .max-w-md div:has(> button) button svg {
              max-width: 20px !important;
              max-height: 20px !important;
              width: 20px !important;
              height: 20px !important;
            }

            /* Ensure social provider buttons have proper layout and constrain overflow */
            .max-w-md button[class*="continueWith"],
            .max-w-md div:has(> button) button {
              display: inline-flex !important;
              align-items: center !important;
              justify-content: center !important;
              gap: 0.5rem !important;
              position: relative !important;
              overflow: hidden !important;
            }

            /* Force social provider button children to be relative positioned */
            .max-w-md button[class*="continueWith"] > *,
            .max-w-md div:has(> button) button > * {
              position: relative !important;
            }

            /* Hide any pseudo-elements on social provider buttons that might contain large icons */
            .max-w-md button[class*="continueWith"]::before,
            .max-w-md button[class*="continueWith"]::after,
            .max-w-md div:has(> button) button::before,
            .max-w-md div:has(> button) button::after {
              display: none !important;
            }
          `}</style>
          <div className="w-full overflow-hidden flex justify-center [&_.flex.items-center.gap-2]:justify-center">
            <BetterAuthView
              key={currentView}
              pathname={currentView}
              redirectTo={redirectTo}
              classNames={{
                continueWith: "justify-center flex-nowrap whitespace-nowrap"
              }}
              localization={{
                EMAIL_PLACEHOLDER: "doctor@dentalemon.com"
              }}
            />
          </div>
          {/* Version Display */}
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              Version {packageJson.version}
            </p>
          </div>
        </div>
      </main>
    </AuthProvider>
  )
}
