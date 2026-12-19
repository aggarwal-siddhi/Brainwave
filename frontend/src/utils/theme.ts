export type ThemeName = 'midnight' | 'parchment' | 'forest' | 'slate'

export interface Theme {
  label: string
  bg: string
  panel: string
  border: string
  text: string
  muted: string
  accent: string
  btn: string
  btnHover: string
  yes: string
  no: string
  primary: string
  primaryText: string
  orb: string
}

export const THEMES: Record<ThemeName, Theme> = {
  midnight: {
    label: 'Midnight', bg: '#0d1220', panel: 'rgba(255,255,255,0.045)', border: 'rgba(255,255,255,0.10)',
    text: '#e6e9f2', muted: '#8f98b3', accent: '#8ea2f0', btn: 'rgba(255,255,255,0.05)', btnHover: 'rgba(255,255,255,0.10)',
    yes: '#5f9c82', no: '#b07878', primary: '#8ea2f0', primaryText: '#0d1220', orb: 'rgba(142,162,240,0.16)',
  },
  parchment: {
    label: 'Parchment', bg: '#f3ead6', panel: '#fbf5e6', border: '#dccfae',
    text: '#3a2e1c', muted: '#7d6c4d', accent: '#a8651f', btn: '#f8f0dc', btnHover: '#efe3c6',
    yes: '#6f9a6a', no: '#b3735f', primary: '#a8651f', primaryText: '#fff8ea', orb: 'rgba(168,101,31,0.14)',
  },
  forest: {
    label: 'Forest', bg: '#0e1a15', panel: 'rgba(255,255,255,0.045)', border: 'rgba(160,220,190,0.14)',
    text: '#e3efe8', muted: '#8aa598', accent: '#7fcfa0', btn: 'rgba(255,255,255,0.05)', btnHover: 'rgba(255,255,255,0.10)',
    yes: '#6fb58b', no: '#b88282', primary: '#7fcfa0', primaryText: '#0e1a15', orb: 'rgba(127,207,160,0.14)',
  },
  slate: {
    label: 'Slate', bg: '#eef1f6', panel: '#ffffff', border: '#d5dbe6',
    text: '#1f2937', muted: '#64748b', accent: '#4a63d6', btn: '#f6f8fb', btnHover: '#e8edf5',
    yes: '#5a9a7e', no: '#b57878', primary: '#4a63d6', primaryText: '#ffffff', orb: 'rgba(74,99,214,0.12)',
  },
}

export function loadTheme(): ThemeName {
  try {
    const v = localStorage.getItem('bw_theme') as ThemeName | null
    if (v && v in THEMES) return v
  } catch { /* ignore */ }
  return 'midnight'
}

export function saveTheme(t: ThemeName) {
  try { localStorage.setItem('bw_theme', t) } catch { /* ignore */ }
}
