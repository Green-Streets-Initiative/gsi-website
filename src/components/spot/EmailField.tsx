'use client'

/**
 * The optional "Your email" field on Report a spot and on a bike note, for a
 * report Shift files with the town (Shift 01988): how a visitor hears back.
 * Same rule as report-route-issue, which drops an address that fails it, so
 * a typo never costs the person their report. The error shows once they
 * leave the field or press Send (`checked`).
 */

/** report-route-issue's own test for an address. */
export const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function emailProblem(value: string): boolean {
  const v = value.trim()
  return v !== '' && !EMAIL_OK.test(v)
}

type Props = {
  id: string
  value: string
  onChange: (v: string) => void
  checked: boolean
  onBlur: () => void
  label: string
  optional: string
  hint: string
  error: string
}

export function EmailField({ id, value, onChange, checked, onBlur, label, optional, hint, error }: Props) {
  const bad = checked && emailProblem(value)
  return (
    <div className="mt-4">
      <label className="block text-[0.9375rem] font-bold" htmlFor={id}>
        {label} <span className="font-normal text-[#4A4D68]">{optional}</span>
      </label>
      <input
        id={id}
        type="email"
        inputMode="email"
        autoComplete="email"
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, 254))}
        onBlur={onBlur}
        aria-invalid={bad || undefined}
        aria-describedby={bad ? `${id}-error ${id}-hint` : `${id}-hint`}
        className={`mt-1.5 block w-full rounded-[10px] border-[1.5px] bg-white px-3 py-2.5 text-[1rem] text-[#191A2E] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] ${bad ? 'border-[#9B2C2C]' : 'border-[rgba(25,26,46,0.45)] focus:border-[#2D6A4F]'}`}
      />
      {bad && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-[0.9375rem] text-[#9B2C2C]">{error}</p>
      )}
      <p id={`${id}-hint`} className="mt-1 text-pretty text-[0.875rem] leading-snug text-[#4A4D68]">{hint}</p>
    </div>
  )
}
