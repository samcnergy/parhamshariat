'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'

const AvatarPanel = dynamic(() => import('./AvatarPanel'), { ssr: false })

export default function AvatarAssistant() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Ask the AI assistant"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-black px-4 py-2.5 text-white shadow-lg transition-opacity hover:opacity-80 sm:bottom-8 sm:right-8"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6 7.5h6M6 10.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="eyebrow text-xs">Ask the AI assistant</span>
      </button>

      {open && <AvatarPanel onClose={() => setOpen(false)} />}
    </>
  )
}
