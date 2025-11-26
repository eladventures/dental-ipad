import { useEffect } from 'react'
import {
  ChangePasswordCard,
  ProvidersCard,
  TwoFactorCard,
  PasskeysCard,
  ApiKeysCard,
  SessionsCard,
} from '@daveyplate/better-auth-ui'
import { Toaster } from 'sonner'
import { AuthProvider } from '../components/AuthProvider'

interface SecuritySettingsProps {
  sdk: any
  navigate?: (path: string) => void
  replace?: (path: string) => void
}

export function SecuritySettings({ sdk, navigate, replace }: SecuritySettingsProps) {
  // Shared classNames for consistent button and layout styling
  const cardClassNames = {
    footer: "flex items-center justify-between p-4",
    primaryButton: "w-auto ml-auto",
    secondaryButton: "w-auto ml-auto",
    destructiveButton: "w-auto ml-auto bg-destructive text-destructive-foreground hover:bg-destructive/90",
    button: "w-auto ml-auto",
    cell: "flex items-center gap-4",
    dialog: {
      content: "max-w-lg",
      footer: "flex items-center justify-end gap-2",
      header: "text-left"
    }
  }

  // Apply destructive styling to "Disable" buttons after component mounts
  useEffect(() => {
    const applyDestructiveStyles = () => {
      // Find all buttons in card footers
      const footerButtons = document.querySelectorAll('[data-slot="card-footer"] button[type="button"]')

      footerButtons.forEach((button) => {
        const buttonText = button.textContent || ''

        // If button contains "Disable", apply destructive styling
        if (buttonText.includes('Disable')) {
          button.classList.add('bg-destructive', 'text-destructive-foreground', 'hover:bg-destructive/90')
          button.classList.remove('bg-primary', 'text-primary-foreground')
        }
      })
    }

    // Apply immediately
    applyDestructiveStyles()

    // Also observe DOM changes to catch dynamically rendered buttons
    const observer = new MutationObserver(applyDestructiveStyles)
    observer.observe(document.body, { childList: true, subtree: true })

    return () => observer.disconnect()
  }, [])

  return (
    <AuthProvider
      navigate={navigate}
      replace={replace}
      social={{
        providers: ["google"]
      }}
    >
      <Toaster position="top-right" richColors closeButton />
      <style>{`
        /* Fix dialog width - make it bigger than default but not full width */
        [role="dialog"] {
          max-width: 32rem !important;
          width: 90vw !important;
        }
      `}</style>
      <div className="flex flex-col gap-6">
        <ChangePasswordCard classNames={cardClassNames} />
        <ProvidersCard classNames={cardClassNames} />
        <TwoFactorCard classNames={cardClassNames} />
        <PasskeysCard classNames={cardClassNames} />
        <ApiKeysCard classNames={cardClassNames} />
        <SessionsCard classNames={cardClassNames} />
      </div>
    </AuthProvider>
  )
}
