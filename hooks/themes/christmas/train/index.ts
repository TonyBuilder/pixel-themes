import type { ThemeMessageRule, ThemeSound, ThemeStyle } from 'claude-code'

import { makeColors } from '../../../make-colors.js'
import type { PixelTheme } from '../../types'
import { SCENE } from './scene'

// Plum walls, walnut and brass.
const { theme, problems } = makeColors({
  label: 'Pixel Train',
  roles: { accent: '#e0a05a', danger: '#d9534a', success: '#7aa874', warning: '#e6b45a', pro: '#c08fc0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#21151b',
        'surface-1': '#2a1b22',
        'surface-2': '#35232b',
        'surface-3': '#412c35',
        'text-primary': '#f6efe9',
        'text-secondary': '#d9c7c8',
        'text-muted': '#b09a9e',
      },
    },
  },
  only: 'dark',
})

const panel: ThemeMessageRule = { radius: 4, paddingX: 16, paddingY: 10 }

const style: ThemeStyle = {
  Heading: { color: '#f0c674', fontFamily: ['serif'] },
  UserMessage: { ...panel, color: '#f8f5ee', backgroundColor: '#2f5a52', borderColor: '#7fb8a6', borderWidth: 2 },
  AssistantMessage: { ...panel, color: '#f6efe9', backgroundColor: '#25181ff2' },
  ToolUse: { color: '#d9c7c8', backgroundColor: '#25181ff2', fontFamily: ['mono'], radius: 4, paddingX: 10 },
}

// Inside the carriage: a low rumble under the floor, now and then a joint in the
// rails, and rarely a spoon against a cup.
const sound: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'brown', drone: true, gain: 0.1, filter: { type: 'lowpass', hz: 110, to: 170 }, tremolo: { hz: 0.4, depth: 0.25 } },
      { wave: 'brown', scatter: 0.22, gain: 0.14, attack: 0.004, release: 0.12, filter: { type: 'lowpass', hz: 260 } },
      { wave: 'bell', notes: ['E6', 'G6'], scatter: 0.04, gain: 0.018, release: 0.5 },
    ],
    reverb: 0.12,
  },
  cues: {
    send: { layers: [{ wave: 'white', gain: 0.1, attack: 0.05, release: 0.3, filter: { type: 'bandpass', hz: 900, to: 2200 } }] },
    tool: { layers: [{ wave: 'white', gain: 0.04, release: 0.04, filter: { type: 'bandpass', hz: 1600 } }] },
    done: { layers: [{ wave: 'bell', notes: ['C5', 'E5', 'G5', 'C6'], step: 0.13, gain: 0.13, release: 0.8 }], reverb: 0.2 },
    ask: { layers: [{ wave: 'triangle', notes: ['E4', 'A4'], step: 0.15, gain: 0.18, release: 0.5 }] },
    error: { layers: [{ wave: 'triangle', notes: ['D4', 'A3'], step: 0.18, gain: 0.18, release: 0.5 }] },
  },
}

export const train: PixelTheme = {
  id: 'train',
  name: 'Pixel Train',
  about: 'A night train through the snow, with cocoa and cards by the window',
  swatches: ['#4b2434', '#8a5a43', '#d9a94e', '#2f5a52', '#6f94b5'],
  scene: SCENE,
  alt: 'The inside of a pixel-art night train at Christmas: small orange mascots play cards over cocoa, push a tea trolley, sleep under a blanket and watch snowy hills go by',
  look: {
    colors: theme,
    backdrop: { scene: 'train', glass: { blur: 12, tint: '#21151b', opacity: 0.55 } },
    overrideColorScheme: 'dark',
  },
  style,
  sound,
  problems,
}
