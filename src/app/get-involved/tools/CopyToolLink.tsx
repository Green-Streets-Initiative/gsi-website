'use client'

import { useState } from 'react'
import posthog from 'posthog-js'

/**
 * Sends one tool to a friend: the phone's share sheet where there is one,
 * else copy to the clipboard, else the link shown to copy by hand (the
 * clipboard is blocked in some in-app browsers, gate 2026-12-11).
 */
export default function CopyToolLink({ href, tool, moment }: { href: string; tool: string; moment: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle')
  const url = () => `${window.location.origin}${href}`

  async function send() {
    const link = url()
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title: tool, text: `${moment}? This might help:`, url: link })
        posthog.capture('volunteer_tool_shared', { tool: href, how: 'share' })
        return
      } catch (e) {
        if ((e as Error)?.name === 'AbortError') return // they closed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(link)
      setState('copied')
      posthog.capture('volunteer_tool_shared', { tool: href, how: 'copy' })
      setTimeout(() => setState('idle'), 2500)
    } catch {
      setState('manual')
    }
  }

  if (state === 'manual') {
    return (
      <label className="grid w-full gap-1 text-[14px] font-semibold text-navy">
        Copy this link:
        <input
          readOnly
          value={url()}
          onFocus={(e) => e.currentTarget.select()}
          autoFocus
          className="min-h-[44px] w-full rounded-[10px] border-[1.5px] border-navy/25 px-3 text-[15px] font-normal text-navy"
        />
      </label>
    )
  }
  return (
    <button
      type="button"
      onClick={send}
      aria-label={`Send the link to ${tool}`}
      className="inline-flex min-h-[44px] items-center justify-center rounded-full border-[1.5px] border-[#2D6A4F] bg-white px-5 text-[16px] font-bold text-[#2D6A4F] hover:bg-[#EEF5F0]"
    >
      {state === 'copied' ? 'Copied' : 'Send the link'}
    </button>
  )
}
