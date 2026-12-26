import type { ThemeMessageRule, ThemeSound, ThemeStyle } from 'claude-code'

import { makeColors } from '../../../make-colors.js'
import type { PixelTheme } from '../../types'
import { SCENE } from './scene'

// Claude's own charcoal, clay and ivory, with pine green and berry red.
const { theme, problems } = makeColors({
  label: 'Pixel Village',
  roles: { accent: '#d97757', danger: '#d9534a', success: '#6aa67a', warning: '#e0ab52', pro: '#b08fd0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#191918',
        'surface-1': '#20201f',
        'surface-2': '#272625',
        'surface-3': '#2d2c2a',
        'text-primary': '#f5f3ec',
        'text-secondary': '#cfcabd',
        'text-muted': '#a8a397',
      },
    },
  },
  only: 'dark',
})

const panel: ThemeMessageRule = { radius: 4, paddingX: 16, paddingY: 10 }

const style: ThemeStyle = {
  Heading: { color: '#eb9a7a', fontFamily: ['serif'] },
  UserMessage: { ...panel, color: '#f8efe4', backgroundColor: '#5a2522', borderColor: '#c2483d', borderWidth: 2 },
  AssistantMessage: { ...panel, color: '#f5f3ec', backgroundColor: '#1c1c1bf2' },
  ToolUse: { color: '#cfcabd', backgroundColor: '#1c1c1bf2', fontFamily: ['mono'], radius: 4, paddingX: 10 },
}

// Muffled winter wind and, now and then, a far sleigh bell.
const sound: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'brown', drone: true, gain: 0.18, filter: { type: 'lowpass', hz: 420 } },
      { wave: 'bell', notes: ['G5', 'B5', 'D6', 'E6'], scatter: 0.07, gain: 0.04, release: 1.6 },
    ],
    reverb: 0.3,
  },
  cues: {
    send: { layers: [{ wave: 'bell', notes: ['D5', 'G5'], step: 0.08, gain: 0.14, release: 0.4 }] },
    tool: { layers: [{ wave: 'bell', notes: ['B6'], gain: 0.035, release: 0.15 }] },
    done: { layers: [{ wave: 'bell', notes: ['G5', 'D5', 'B5', 'G5'], step: 0.13, gain: 0.14, release: 0.8 }], reverb: 0.3 },
    ask: { layers: [{ wave: 'bell', notes: ['D5', 'A5'], step: 0.15, gain: 0.16, release: 0.6 }] },
    error: { layers: [{ wave: 'triangle', notes: ['E4', 'C4'], step: 0.18, gain: 0.18, release: 0.5 }] },
  },
}

export const village: PixelTheme = {
  id: 'village',
  name: 'Pixel Village',
  about: 'A snowy village, a big tree and mascots in Santa hats',
  swatches: ['#191918', '#d97757', '#c2483d', '#5b8a66', '#f0eee6'],
  scene: SCENE,
  alt: 'A snowy pixel-art village at night: small orange mascots in Santa hats build a snowman, trim a tree, skate and sit by a fire',
  look: {
    colors: theme,
    backdrop: { scene: 'village', glass: { blur: 12, tint: '#191918', opacity: 0.55 } },
    overrideColorScheme: 'dark',
  },
  style,
  sound,
  problems,
}
