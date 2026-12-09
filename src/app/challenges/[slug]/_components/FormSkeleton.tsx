/**
 * The entry form's shape while the page reads the visitor's saved sign-in and
 * draft (review 7: a blank area for 2 to 3 seconds looked broken).
 */
export default function FormSkeleton({ label }: { label: string }) {
  const bar = 'rounded-[12px] bg-navy/[0.07] motion-safe:animate-pulse'
  return (
    <div role="status" aria-label={label} className="space-y-5">
      <div className={`${bar} h-5 w-2/3`} />
      <div className={`${bar} h-[52px] w-full`} />
      <div className={`${bar} h-5 w-1/3`} />
      <div className={`${bar} h-[52px] w-full`} />
      <div className={`${bar} h-[52px] w-40 rounded-full`} />
    </div>
  )
}
