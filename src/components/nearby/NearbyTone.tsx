'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { StyleSpecification } from 'maplibre-gl'
import { gsiMapStyle } from '@/lib/maps/drawn/style'

/**
 * Which surface the /nearby tree is painting on. The components take their
 * colors from the `--nb-*` variables (globals.css: `.nearby-tone` is the
 * app-dark original, `.nearby-tone-light` the site's cream system); this
 * context carries the same choice to the one place CSS can't reach — the
 * MapLibre basemap style and its line casings.
 */
export type NearbyTone = 'dark' | 'light'

const Ctx = createContext<NearbyTone>('dark')

export function NearbyToneProvider({ tone, children }: { tone: NearbyTone; children: ReactNode }) {
  return <Ctx.Provider value={tone}>{children}</Ctx.Provider>
}

export const useNearbyTone = () => useContext(Ctx)

/** Our Green Streets map, by night and by day (src/lib/maps/drawn/style.ts). */
export const BASEMAP_STYLE: Record<NearbyTone, StyleSpecification> = {
  dark: gsiMapStyle({ dark: true }),
  light: gsiMapStyle(),
}

/** Casing drawn under corridor lines so they read on the basemap. */
export const CORRIDOR_CASING: Record<NearbyTone, string> = { dark: '#191A2E', light: '#ffffff' }
