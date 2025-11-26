import React from 'react'
import logoSvg from '#/assets/images/logo.svg'

export function Logo({ className }: { className?: string }) {
  return (
    <div className={className}>
      <img
        src={logoSvg}
        alt="DentaLemon"
        className="h-12 w-auto"
      />
    </div>
  )
}
