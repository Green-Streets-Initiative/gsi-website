'use client'

interface BlockDef {
  i: number
  name: string | null
  mid: { lat: number; lng: number }
}

interface BlockCheck {
  block_index: number
  verdict: 'fine' | 'soso' | 'rough'
}

interface Props {
  blocks: BlockDef[]
  visitedBlocks: Set<number>
  blockChecks: BlockCheck[]
  onTap: (blockIndex: number) => void
}

const VERDICT_COLORS: Record<string, string> = {
  fine: 'bg-[#2C7A52] text-white',
  soso: 'bg-[#B45309] text-white',
  rough: 'bg-[#DC2626] text-white',
}

export default function BlockStrip({ blocks, visitedBlocks, blockChecks, onTap }: Props) {
  if (blocks.length === 0) return null

  const checksByBlock = new Map<number, string>()
  for (const c of blockChecks) {
    if (!checksByBlock.has(c.block_index)) {
      checksByBlock.set(c.block_index, c.verdict)
    }
  }

  return (
    <div className="mt-3">
      <p className="mb-1.5 text-[14px] font-medium text-[#4B5563]">Blocks</p>
      <div className="flex gap-1 overflow-x-auto pb-1">
        {blocks.map((b) => {
          const verdict = checksByBlock.get(b.i)
          const walked = visitedBlocks.has(b.i)
          let className =
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[14px] font-bold transition cursor-pointer '
          if (verdict) {
            className += VERDICT_COLORS[verdict]
          } else if (walked) {
            className += 'border-2 border-[#2C7A52] bg-white text-[#2C6E49]'
          } else {
            className += 'bg-gray-100 text-[#4B5563]'
          }
          return (
            <button
              key={b.i}
              onClick={() => onTap(b.i)}
              title={b.name ?? `Block ${b.i + 1}`}
              aria-label={`${b.name ?? `Block ${b.i + 1}`}${verdict ? `, ${verdict === 'soso' ? 'so-so' : verdict}` : walked ? ', walked' : ''}`}
              className={className}
            >
              {b.i + 1}
            </button>
          )
        })}
      </div>
    </div>
  )
}
