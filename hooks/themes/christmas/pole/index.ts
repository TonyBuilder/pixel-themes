import type { ThemeMessageRule, ThemeSound, ThemeStyle } from 'claude-code'

import { makeColors } from '../../../make-colors.js'
import type { PixelTheme } from '../../types'
import { SCENE } from './scene'

// Polar night, lit by the aurora.
const { theme, problems } = makeColors({
  label: 'Pixel Pole',
  roles: { accent: '#6fcfa8', danger: '#d9534a', success: '#6fcfa8', warning: '#e6b45a', pro: '#a493dc' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#101a30',
        'surface-1': '#15213b',
        'surface-2': '#1c2a48',
        'surface-3': '#243556',
        'text-primary': '#f1f5f8',
        'text-secondary': '#c0cfdf',
        'text-muted': '#92a5bd',
      },
    },
  },
  only: 'dark',
})

const panel: ThemeMessageRule = { radius: 4, paddingX: 16, paddingY: 10 }

const style: ThemeStyle = {
  Heading: { color: '#8fe3bd', fontFamily: ['serif'] },
  UserMessage: { ...panel, color: '#f8f5ee', backgroundColor: '#22605a', borderColor: '#7fe3b4', borderWidth: 2 },
  AssistantMessage: { ...panel, color: '#f1f5f8', backgroundColor: '#121d35f2' },
  ToolUse: { color: '#c0cfdf', backgroundColor: '#121d35f2', fontFamily: ['mono'], radius: 4, paddingX: 10 },
}

// Wide open and nearly silent: a low, slow wind, ice that creaks far away, and
// a high note now and then for the lights.
const sound: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'brown', drone: true, gain: 0.1, filter: { type: 'lowpass', hz: 160, to: 300 }, tremolo: { hz: 0.06, depth: 0.6 } },
      { wave: 'triangle', notes: ['D3', 'F3'], scatter: 0.03, gain: 0.03, attack: 0.1, release: 0.9 },
      { wave: 'bell', notes: ['D5', 'A5', 'B5', 'E6'], scatter: 0.05, gain: 0.025, attack: 0.05, release: 2 },
    ],
    reverb: 0.45,
  },
  cues: {
    send: { layers: [{ wave: 'white', gain: 0.1, attack: 0.05, release: 0.3, filter: { type: 'bandpass', hz: 900, to: 2200 } }] },
    tool: { layers: [{ wave: 'white', gain: 0.04, release: 0.04, filter: { type: 'bandpass', hz: 1600 } }] },
    done: { layers: [{ wave: 'bell', notes: ['C5', 'E5', 'G5', 'C6'], step: 0.13, gain: 0.13, release: 0.8 }], reverb: 0.2 },
    ask: { layers: [{ wave: 'triangle', notes: ['E4', 'A4'], step: 0.15, gain: 0.18, release: 0.5 }] },
    error: { layers: [{ wave: 'triangle', notes: ['D4', 'A3'], step: 0.18, gain: 0.18, release: 0.5 }] },
  },
}

export const pole: PixelTheme = {
  id: 'pole',
  name: 'Pixel Pole',
  about: 'The North Pole under the northern lights, with penguins and an igloo',
  swatches: ['#0d1430', '#7fe3b4', '#6a5fb0', '#b4c8e0', '#c94f43'],
  scene: SCENE,
  alt: 'The North Pole in pixel art under green northern lights: small orange mascots fish through the ice, feed penguins and look through a telescope beside an igloo and a sleeping polar bear',
  look: {
    colors: theme,
    backdrop: { scene: 'pole', glass: { blur: 12, tint: '#101a30', opacity: 0.55 } },
    overrideColorScheme: 'dark',
  },
  style,
  sound,
  problems,
}
