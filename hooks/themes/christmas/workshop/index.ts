import type { ThemeMessageRule, ThemeSound, ThemeStyle } from 'claude-code'

import { makeColors } from '../../../make-colors.js'
import type { PixelTheme } from '../../types'
import { SCENE } from './scene'

// Warm brick and copper, by lamplight.
const { theme, problems } = makeColors({
  label: 'Pixel Workshop',
  roles: { accent: '#e08a55', danger: '#d9534a', success: '#7aa874', warning: '#e6b45a', pro: '#b08fd0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1f1714',
        'surface-1': '#271d19',
        'surface-2': '#31251f',
        'surface-3': '#3c2d26',
        'text-primary': '#f5f0e8',
        'text-secondary': '#d8c9bb',
        'text-muted': '#ad9a8b',
      },
    },
  },
  only: 'dark',
})

const panel: ThemeMessageRule = { radius: 4, paddingX: 16, paddingY: 10 }

const style: ThemeStyle = {
  Heading: { color: '#f0c674', fontFamily: ['serif'] },
  UserMessage: { ...panel, color: '#f8f5ee', backgroundColor: '#35614a', borderColor: '#8fc49a', borderWidth: 2 },
  AssistantMessage: { ...panel, color: '#f5f0e8', backgroundColor: '#221915f2' },
  ToolUse: { color: '#d8c9bb', backgroundColor: '#221915f2', fontFamily: ['mono'], radius: 4, paddingX: 10 },
}

// A quiet room at work: a clock ticks, now and then a small hammer taps on wood,
// and a toy bell rings from the shelf.
const sound: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'brown', drone: true, gain: 0.05, filter: { type: 'lowpass', hz: 120, to: 200 }, tremolo: { hz: 0.06, depth: 0.4 } },
      { wave: 'white', scatter: 0.4, gain: 0.03, attack: 0.002, release: 0.03, filter: { type: 'bandpass', hz: 2400 } },
      { wave: 'triangle', notes: ['G3', 'A3'], scatter: 0.1, gain: 0.07, attack: 0.002, release: 0.08 },
      { wave: 'bell', notes: ['C5', 'E5', 'G5', 'A5'], scatter: 0.05, gain: 0.03, release: 1.2 },
    ],
    reverb: 0.15,
  },
  cues: {
    send: { layers: [{ wave: 'white', gain: 0.1, attack: 0.05, release: 0.3, filter: { type: 'bandpass', hz: 900, to: 2200 } }] },
    tool: { layers: [{ wave: 'white', gain: 0.04, release: 0.04, filter: { type: 'bandpass', hz: 1600 } }] },
    done: { layers: [{ wave: 'bell', notes: ['C5', 'E5', 'G5', 'C6'], step: 0.13, gain: 0.13, release: 0.8 }], reverb: 0.2 },
    ask: { layers: [{ wave: 'triangle', notes: ['E4', 'A4'], step: 0.15, gain: 0.18, release: 0.5 }] },
    error: { layers: [{ wave: 'triangle', notes: ['D4', 'A3'], step: 0.18, gain: 0.18, release: 0.5 }] },
  },
}

export const workshop: PixelTheme = {
  id: 'workshop',
  name: 'Pixel Workshop',
  about: 'A toy workshop with a big machine, a belt of gifts and busy mascots',
  swatches: ['#1f1714', '#8a5a43', '#d9a94e', '#c94f43', '#4f8463'],
  scene: SCENE,
  alt: 'A pixel-art toy workshop at Christmas: small orange mascots pull the lever of a big machine, paint a rocking horse, wrap gifts and check a long list while toys ride by on a belt',
  look: {
    colors: theme,
    backdrop: { scene: 'workshop', glass: { blur: 12, tint: '#1f1714', opacity: 0.55 } },
    overrideColorScheme: 'dark',
  },
  style,
  sound,
  problems,
}
