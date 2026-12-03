/**
 * A small Mapbox Vector Tile (MVT 2.1) reader: enough to turn one OpenFreeMap
 * tile into layers of features with tags and geometry, for drawing our own
 * maps on the server. Kept free of imports so a Node script can use it too.
 *
 * Geometry comes back as rings/lines of [x, y] in tile units (0..extent).
 */

export type MvtGeom = [number, number][][]

export interface MvtFeature {
  /** 1 point, 2 line, 3 polygon */
  type: 1 | 2 | 3
  tags: Record<string, string | number | boolean>
  geom: MvtGeom
}

export interface MvtLayer {
  name: string
  extent: number
  features: MvtFeature[]
}

class Reader {
  pos = 0
  constructor(public buf: Uint8Array, public end = buf.length) {}
  varint(): number {
    let result = 0
    let shift = 0
    let b: number
    do {
      b = this.buf[this.pos++]
      result += (b & 0x7f) * 2 ** shift
      shift += 7
    } while (b & 0x80)
    return result
  }
  svarint(): number {
    const n = this.varint()
    return n % 2 === 1 ? (n + 1) / -2 : n / 2
  }
  bytes(): Uint8Array {
    const len = this.varint()
    const out = this.buf.subarray(this.pos, this.pos + len)
    this.pos += len
    return out
  }
  skip(wire: number) {
    if (wire === 0) this.varint()
    else if (wire === 1) this.pos += 8
    else if (wire === 2) this.pos += this.varint()
    else if (wire === 5) this.pos += 4
    else throw new Error('mvt: unknown wire type ' + wire)
  }
}

const utf8 = new TextDecoder()

function readValue(buf: Uint8Array): string | number | boolean {
  const r = new Reader(buf)
  let v: string | number | boolean = ''
  while (r.pos < r.end) {
    const tag = r.varint()
    const field = tag >> 3
    const wire = tag & 7
    if (field === 1) v = utf8.decode(r.bytes())
    else if (field === 2) { v = new DataView(buf.buffer, buf.byteOffset + r.pos, 4).getFloat32(0, true); r.pos += 4 }
    else if (field === 3) { v = new DataView(buf.buffer, buf.byteOffset + r.pos, 8).getFloat64(0, true); r.pos += 8 }
    else if (field === 4 || field === 5) v = r.varint()
    else if (field === 6) v = r.svarint()
    else if (field === 7) v = r.varint() === 1
    else r.skip(wire)
  }
  return v
}

function packed(buf: Uint8Array): number[] {
  const r = new Reader(buf)
  const out: number[] = []
  while (r.pos < r.end) out.push(r.varint())
  return out
}

function decodeGeometry(cmds: number[]): MvtGeom {
  const parts: [number, number][][] = []
  let cur: [number, number][] | null = null
  let x = 0
  let y = 0
  let i = 0
  while (i < cmds.length) {
    const ci = cmds[i++]
    const id = ci & 7
    const count = ci >> 3
    if (id === 1 || id === 2) {
      for (let k = 0; k < count; k++) {
        const dx = cmds[i++]
        const dy = cmds[i++]
        x += (dx >> 1) ^ -(dx & 1)
        y += (dy >> 1) ^ -(dy & 1)
        if (id === 1) {
          cur = [[x, y]]
          parts.push(cur)
        } else cur?.push([x, y])
      }
    } else if (id === 7 && cur) {
      cur.push([cur[0][0], cur[0][1]])
    }
  }
  return parts
}

/** Decode a whole tile. `want` limits which layers are read (others skipped). */
export function decodeMvt(data: Uint8Array, want?: Set<string>): Record<string, MvtLayer> {
  const out: Record<string, MvtLayer> = {}
  const r = new Reader(data)
  while (r.pos < r.end) {
    const tag = r.varint()
    if (tag >> 3 !== 3 || (tag & 7) !== 2) { r.skip(tag & 7); continue }
    const lb = r.bytes()
    const lr = new Reader(lb)
    let name = ''
    let extent = 4096
    const keys: string[] = []
    const values: (string | number | boolean)[] = []
    const raw: Uint8Array[] = []
    while (lr.pos < lr.end) {
      const t = lr.varint()
      const f = t >> 3
      if (f === 1) name = utf8.decode(lr.bytes())
      else if (f === 2) raw.push(lr.bytes())
      else if (f === 3) keys.push(utf8.decode(lr.bytes()))
      else if (f === 4) values.push(readValue(lr.bytes()))
      else if (f === 5) extent = lr.varint()
      else lr.skip(t & 7)
    }
    if (want && !want.has(name)) continue
    const features: MvtFeature[] = []
    for (const fb of raw) {
      const fr = new Reader(fb)
      let type = 0
      let tags: number[] = []
      let geom: number[] = []
      while (fr.pos < fr.end) {
        const t = fr.varint()
        const f = t >> 3
        if (f === 2) tags = packed(fr.bytes())
        else if (f === 3) type = fr.varint()
        else if (f === 4) geom = packed(fr.bytes())
        else fr.skip(t & 7)
      }
      if (type < 1 || type > 3) continue
      const tagObj: Record<string, string | number | boolean> = {}
      for (let k = 0; k + 1 < tags.length; k += 2) tagObj[keys[tags[k]]] = values[tags[k + 1]]
      features.push({ type: type as 1 | 2 | 3, tags: tagObj, geom: decodeGeometry(geom) })
    }
    out[name] = { name, extent, features }
  }
  return out
}
