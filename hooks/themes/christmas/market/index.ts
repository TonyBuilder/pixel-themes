import type { ThemeMessageRule, ThemeSound, ThemeStyle } from 'claude-code'

import { makeColors } from '../../../make-colors.js'
import type { PixelTheme } from '../../types'
import { SCENE } from './scene'

// A blue evening with golden windows.
const { theme, problems } = makeColors({
  label: 'Pixel Market',
  roles: { accent: '#e8a55c', danger: '#d9534a', success: '#7aa874', warning: '#f0c674', pro: '#b08fd0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#171a30',
        'surface-1': '#1d213b',
        'surface-2': '#252a48',
        'surface-3': '#2e3455',
        'text-primary': '#f4f2ea',
        'text-secondary': '#c9cde0',
        'text-muted': '#9ca2bf',
      },
    },
  },
  only: 'dark',
})

const panel: ThemeMessageRule = { radius: 4, paddingX: 16, paddingY: 10 }

const style: ThemeStyle = {
  Heading: { color: '#f0c674', fontFamily: ['serif'] },
  UserMessage: { ...panel, color: '#f8f5ee', backgroundColor: '#7a3038', borderColor: '#e59a8f', borderWidth: 2 },
  AssistantMessage: { ...panel, color: '#f4f2ea', backgroundColor: '#1a1d35f2' },
  ToolUse: { color: '#c9cde0', backgroundColor: '#1a1d35f2', fontFamily: ['mono'], radius: 4, paddingX: 10 },
}

// The square from a little way off: a low murmur, and a music box that plays a
// note now and then.
const sound: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'brown', drone: true, gain: 0.06, filter: { type: 'lowpass', hz: 200, to: 320 }, tremolo: { hz: 0.13, depth: 0.5 } },
      { wave: 'pink', drone: true, gain: 0.01, pan: 0.2, filter: { type: 'bandpass', hz: 380, to: 520 }, tremolo: { hz: 0.21, depth: 0.7 } },
      { wave: 'bell', notes: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'], scatter: 0.13, gain: 0.035, release: 1.4 },
    ],
    reverb: 0.3,
  },
  cues: {
    send: { layers: [{ wave: 'white', gain: 0.1, attack: 0.05, release: 0.3, filter: { type: 'bandpass', hz: 900, to: 2200 } }] },
    tool: { layers: [{ wave: 'white', gain: 0.04, release: 0.04, filter: { type: 'bandpass', hz: 1600 } }] },
    done: { layers: [{ wave: 'bell', notes: ['C5', 'E5', 'G5', 'C6'], step: 0.13, gain: 0.13, release: 0.8 }], reverb: 0.2 },
    ask: { layers: [{ wave: 'triangle', notes: ['E4', 'A4'], step: 0.15, gain: 0.18, release: 0.5 }] },
    error: { layers: [{ wave: 'triangle', notes: ['D4', 'A3'], step: 0.18, gain: 0.18, release: 0.5 }] },
  },
}

export const market: PixelTheme = {
  id: 'market',
  name: 'Pixel Market',
  about: 'A Christmas market with stalls, a carousel and carol singers',
  swatches: ['#232a5a', '#8a4f45', '#f0c674', '#c94f43', '#4f8463'],
  scene: SCENE,
  alt: 'A pixel-art Christmas market in the evening: small orange mascots sell gingerbread and cocoa, ride a carousel and sing carols by a tall tree in front of lit townhouses',
  look: {
    colors: theme,
    backdrop: { scene: 'market', glass: { blur: 12, tint: '#171a30', opacity: 0.55 } },
    overrideColorScheme: 'dark',
  },
  style,
  sound,
  problems,
}
