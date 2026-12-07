'use client'

import { useCallback, useEffect } from 'react'
import { useNuanceConversation } from '@nuancelabs/js-sdk/react'
import {
  LegalRequiredError,
  MediaAccessError,
  WebRTCUnavailableError,
} from '@nuancelabs/js-sdk'

type AvatarPanelProps = {
  onClose: () => void
}

export default function AvatarPanel({ onClose }: AvatarPanelProps) {
  const fetchToken = useCallback(async () => {
    const res = await fetch('/api/nuance-token', { method: 'POST' })
    if (!res.ok) throw new Error('server error')
    const data = (await res.json()) as { token?: string }
    if (!data.token) throw new Error('no token returned')
    return data.token
  }, [])

  const { state, error, videoRef, audioRef, start, end } = useNuanceConversation({
    token: fetchToken,
    mediaDevices: { cameraEnabled: false },
  })

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const isConnected = state === 'connected'
  const isConnecting = state === 'queued' || state === 'connecting'
  const hasEnded = state === 'disconnected'

  function renderError() {
    if (!error) return null
    if (error instanceof LegalRequiredError) {
      return (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-red-600">
            The Nuance account must accept the Developer Agreement and Acceptable
            Use Policy at <strong>platform.nuancelabs.ai</strong> before the
            assistant can connect.
          </p>
          <button
            onClick={onClose}
            className="eyebrow bg-black px-5 py-2.5 text-white hover:opacity-80"
          >
            Close
          </button>
        </div>
      )
    }
    if (error instanceof MediaAccessError && error.device === 'microphone') {
      return (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-red-600">
            Microphone access is required. Please allow it in your browser and
            try again.
          </p>
          <button
            onClick={() => void start()}
            className="eyebrow bg-black px-5 py-3 text-white hover:opacity-80"
          >
            Try again
          </button>
        </div>
      )
    }
    if (error instanceof WebRTCUnavailableError) {
      return (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-red-600">
            Your browser does not support voice calls. Please try a different
            browser.
          </p>
          <button onClick={onClose} className="eyebrow bg-black px-5 py-2.5 text-white hover:opacity-80">
            Close
          </button>
        </div>
      )
    }
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-red-600">
          Could not connect. Please try again.
        </p>
        <button
          onClick={() => void start()}
          className="eyebrow bg-black px-5 py-3 text-white hover:opacity-80"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI assistant for Parham Shariat"
      className="fixed inset-0 z-50 flex items-end justify-end p-4 sm:items-center sm:justify-end sm:p-8"
    >
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* panel */}
      <div className="relative z-10 flex w-full max-w-xs flex-col overflow-hidden border border-grey-4 bg-background shadow-2xl sm:w-72">
        {/* header */}
        <div className="flex items-center justify-between border-b border-grey-4 px-4 py-3">
          <p className="eyebrow text-xs text-foreground/70">AI Assistant</p>
          <button
            onClick={onClose}
            aria-label="Close assistant"
            className="text-foreground/50 hover:text-foreground"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M2 2l12 12M14 2L2 14"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* avatar video -- kept in DOM so refs survive re-renders; hidden when not connected */}
        <div
          className="relative overflow-hidden bg-black"
          style={isConnected ? { aspectRatio: '9/16', maxHeight: '52vh' } : { height: 0 }}
          aria-hidden={!isConnected}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover"
          />
          <audio ref={audioRef} autoPlay />
        </div>

        {/* body */}
        <div className="p-4">
          {error ? (
            renderError()
          ) : isConnected ? (
            <button
              onClick={() => void end()}
              className="eyebrow w-full border border-black px-5 py-2.5 text-sm transition-colors hover:bg-black hover:text-white"
            >
              End conversation
            </button>
          ) : isConnecting ? (
            <p className="eyebrow text-sm text-foreground/60">
              {state === 'queued' ? 'Waiting for a slot...' : 'Connecting...'}
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {hasEnded && (
                <p className="text-sm text-foreground/70">Conversation ended.</p>
              )}
              {!hasEnded && (
                <p className="text-sm text-foreground/80">
                  Ask me about Parham&apos;s books, ReTHINK CNERGY, or Generative
                  Engine Optimization.
                </p>
              )}
              <button
                onClick={() => void start()}
                className="eyebrow bg-black px-5 py-3 text-white transition-opacity hover:opacity-80"
              >
                {hasEnded ? 'Start new conversation' : 'Start voice conversation'}
              </button>
              {!hasEnded && (
                <p className="text-xs text-foreground/50">
                  Microphone required. AI-generated assistant.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
