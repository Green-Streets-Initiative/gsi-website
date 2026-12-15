'use client'

// Shared inputs for the volunteer walk form and the walk audit wrap-up.
// Choices are on/off buttons in a labelled group (a screen reader hears which one is on),
// every field has a label tied to it, and every target is at least 44px tall
// (Impeccable audit 2026-12-12).

import { useId } from 'react'

const FIELD =
  'rounded-lg border border-gray-500 bg-white px-3 py-2 text-[16px] text-[#191A2E] focus:border-[#2966E5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2966E5]/40'

export function RadioGroup({ label, hint, value, options, onChange }: {
  label: string
  /** One line under the label on what is being asked. */
  hint?: string
  value: string | null
  options: { value: string; label: string }[]
  onChange: (v: string) => void
}) {
  const id = useId()
  return (
    <div className="mb-4">
      <p id={id} className={`${hint ? 'mb-0.5' : 'mb-2'} text-[15px] font-semibold text-[#191A2E]`}>{label}</p>
      {hint && <p className="mb-2 text-[14px] text-[#374151]">{hint}</p>}
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const on = value === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(opt.value)}
              className={`min-h-[44px] rounded-lg border px-3.5 text-[15px] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2966E5] ${
                on
                  ? 'border-[#2966E5] bg-[#2966E5] font-semibold text-white'
                  : 'border-gray-400 bg-white text-[#374151] hover:border-[#2966E5]'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function ConditionalNote({ show, value, onChange, placeholder, label = 'Tell us more' }: {
  show: boolean
  value: string
  onChange: (v: string) => void
  placeholder?: string
  label?: string
}) {
  if (!show) return null
  return (
    <textarea
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder ?? 'Describe...'}
      rows={2}
      className={`mt-1 mb-3 w-full ${FIELD}`}
    />
  )
}

export function ScoreSlider({ label, value, onChange }: {
  label: string; value: number; onChange: (v: number) => void
}) {
  const id = useId()
  return (
    <div className="mb-4">
      <div className="mb-1 flex items-center justify-between">
        <label htmlFor={id} className="text-[15px] font-semibold text-[#191A2E]">{label}</label>
        <span className="text-lg font-bold text-[#2966E5]">{value}</span>
      </div>
      <input
        id={id}
        type="range" min={1} max={10} step={1} value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full accent-[#2966E5]"
      />
      <div className="flex justify-between text-[13px] text-[#4B5563]">
        <span>1 (Poor)</span><span>10 (Excellent)</span>
      </div>
    </div>
  )
}

export function Scale5({ label, low, high, value, onChange }: {
  label: string
  low: string
  high: string
  value: number | null
  onChange: (v: number) => void
}) {
  const id = useId()
  return (
    <div className="mb-4">
      <p id={id} className={`${hint ? 'mb-0.5' : 'mb-2'} text-[15px] font-semibold text-[#191A2E]`}>{label}</p>
      {hint && <p className="mb-2 text-[14px] text-[#374151]">{hint}</p>}
      <div role="group" aria-labelledby={id} className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={value === n}
            aria-label={n === 1 ? `1, ${low}` : n === 5 ? `5, ${high}` : String(n)}
            onClick={() => onChange(n)}
            className={`h-11 flex-1 rounded-lg border text-[15px] font-semibold transition ${
              value === n
                ? 'border-[#2966E5] bg-[#2966E5] text-white'
                : 'border-gray-400 bg-white text-[#374151] hover:border-[#2966E5]'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[13px] text-[#4B5563]">
        <span>1 — {low}</span>
        <span>5 — {high}</span>
      </div>
    </div>
  )
}

export function NumberField({ label, value, onChange, placeholder, unit }: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  unit?: string
}) {
  const id = useId()
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1 block text-[15px] font-semibold text-[#191A2E]">{label}</label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-28 ${FIELD}`}
        />
        {unit && <span className="text-[14px] text-[#4B5563]">{unit}</span>}
      </div>
    </div>
  )
}

export function FreeTextField({ label, value, onChange, placeholder, rows = 2 }: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
}) {
  const id = useId()
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1 block text-[15px] font-semibold text-[#191A2E]">{label}</label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className={`w-full ${FIELD}`}
      />
    </div>
  )
}
