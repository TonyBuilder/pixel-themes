import type { ThemeMessageRule, ThemeSound, ThemeStyle } from 'claude-code'

import { makeColors } from '../../../make-colors.js'
import type { PixelTheme } from '../../types'
import { SCENE } from './scene'

// Dark timber and ivory, lit by the fire: clay and amber.
const { theme, problems } = makeColors({
  label: 'Pixel Cabin',
  roles: { accent: '#e08a55', danger: '#d9534a', success: '#7aa874', warning: '#e6b45a', pro: '#b08fd0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1d1511',
        'surface-1': '#251b16',
        'surface-2': '#2d211b',
        'surface-3': '#352720',
        'text-primary': '#f7f1e6',
        'text-secondary': '#d6cab8',
        'text-muted': '#b0a08d',
      },
    },
  },
  only: 'dark',
})

const panel: ThemeMessageRule = { radius: 4, paddingX: 16, paddingY: 10 }

const style: ThemeStyle = {
  Heading: { color: '#f0b56e', fontFamily: ['serif'] },
  UserMessage: { ...panel, color: '#fbf0dc', backgroundColor: '#5a3418', borderColor: '#d9954a', borderWidth: 2 },
  AssistantMessage: { ...panel, color: '#f7f1e6', backgroundColor: '#201712f2' },
  ToolUse: { color: '#d6cab8', backgroundColor: '#201712f2', fontFamily: ['mono'], radius: 4, paddingX: 10 },
}

// The fire is in the room and the wind is not. Far behind shut windows it rises and
// sinks slowly, all rumble and no hiss. Close by, a single crack every few seconds, and now and then a soft note from a music box.
const sound: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'brown', drone: true, gain: 0.08, filter: { type: 'lowpass', hz: 110, to: 210 }, tremolo: { hz: 0.07, depth: 0.45 } },
      { wave: 'pink', drone: true, gain: 0.015, pan: -0.3, filter: { type: 'bandpass', hz: 220, to: 340 }, tremolo: { hz: 0.11, depth: 0.8 } },
      { wave: 'white', scatter: 0.17, gain: 0.17, attack: 0.002, release: 0.04, filter: { type: 'bandpass', hz: 1500 } },
      { wave: 'white', scatter: 0.07, gain: 0.22, attack: 0.002, release: 0.07, filter: { type: 'bandpass', hz: 800 } },
      { wave: 'bell', notes: ['C5', 'E5', 'G5', 'A5'], scatter: 0.05, gain: 0.03, release: 1.4 },
    ],
    reverb: 0.15,
  },
  cues: {
    send: { layers: [{ wave: 'triangle', notes: ['G4', 'C5'], step: 0.08, gain: 0.16, release: 0.3 }] },
    tool: { layers: [{ wave: 'white', gain: 0.04, release: 0.04, filter: { type: 'bandpass', hz: 1600 } }] },
    done: { layers: [{ wave: 'bell', notes: ['C5', 'E5', 'G5', 'C6'], step: 0.13, gain: 0.13, release: 0.8 }], reverb: 0.2 },
    ask: { layers: [{ wave: 'triangle', notes: ['E4', 'A4'], step: 0.15, gain: 0.18, release: 0.5 }] },
    error: { layers: [{ wave: 'triangle', notes: ['D4', 'A3'], step: 0.18, gain: 0.18, release: 0.5 }] },
  },
}

export const cabin: PixelTheme = {
  id: 'cabin',
  name: 'Pixel Cabin',
  about: 'A log cabin with a fire, a tree and mascots at home',
  swatches: ['#1d1511', '#8a5a43', '#e08a55', '#c94f43', '#f0c674'],
  scene: SCENE,
  alt: 'The inside of a pixel-art log cabin at Christmas: small orange mascots read in an armchair, toast a marshmallow at the fireplace, jump out of a gift box and get tangled in lights by the tree',
  look: {
    colors: theme,
    backdrop: { scene: 'cabin', glass: { blur: 12, tint: '#1d1511', opacity: 0.55 } },
    overrideColorScheme: 'dark',
  },
  style,
  sound,
  problems,
}
