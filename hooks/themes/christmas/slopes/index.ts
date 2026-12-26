import type { ThemeMessageRule, ThemeSound, ThemeStyle } from 'claude-code'

import { makeColors } from '../../../make-colors.js'
import type { PixelTheme } from '../../types'
import { SCENE } from './scene'

// The night side of the mountain, with the last sun on the peaks.
const { theme, problems } = makeColors({
  label: 'Pixel Slopes',
  roles: { accent: '#e59a7c', danger: '#d9534a', success: '#7aa874', warning: '#e6b45a', pro: '#b08fd0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#161a2b',
        'surface-1': '#1c2135',
        'surface-2': '#232940',
        'surface-3': '#2b324c',
        'text-primary': '#f3f3f0',
        'text-secondary': '#c6cbdc',
        'text-muted': '#9aa2bb',
      },
    },
  },
  only: 'dark',
})

const panel: ThemeMessageRule = { radius: 4, paddingX: 16, paddingY: 10 }

const style: ThemeStyle = {
  Heading: { color: '#f2b8a0', fontFamily: ['serif'] },
  UserMessage: { ...panel, color: '#f4f6fc', backgroundColor: '#34507a', borderColor: '#8fb4de', borderWidth: 2 },
  AssistantMessage: { ...panel, color: '#f3f3f0', backgroundColor: '#191d2ff2' },
  ToolUse: { color: '#c6cbdc', backgroundColor: '#191d2ff2', fontFamily: ['mono'], radius: 4, paddingX: 10 },
}

// Open air: a light wind that comes and goes, now and then the swish of skis far
// up the hill, and a cowbell from the finish.
const sound: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'brown', drone: true, gain: 0.12, filter: { type: 'lowpass', hz: 240, to: 480 }, tremolo: { hz: 0.08, depth: 0.5 } },
      { wave: 'white', scatter: 0.09, gain: 0.05, attack: 0.35, release: 0.9, filter: { type: 'bandpass', hz: 1500, to: 800 } },
      { wave: 'bell', notes: ['E5', 'G5', 'B5'], scatter: 0.05, gain: 0.03, release: 0.7 },
    ],
    reverb: 0.25,
  },
  cues: {
    send: { layers: [{ wave: 'white', gain: 0.1, attack: 0.05, release: 0.3, filter: { type: 'bandpass', hz: 900, to: 2200 } }] },
    tool: { layers: [{ wave: 'white', gain: 0.04, release: 0.04, filter: { type: 'bandpass', hz: 1600 } }] },
    done: { layers: [{ wave: 'bell', notes: ['C5', 'E5', 'G5', 'C6'], step: 0.13, gain: 0.13, release: 0.8 }], reverb: 0.2 },
    ask: { layers: [{ wave: 'triangle', notes: ['E4', 'A4'], step: 0.15, gain: 0.18, release: 0.5 }] },
    error: { layers: [{ wave: 'triangle', notes: ['D4', 'A3'], step: 0.18, gain: 0.18, release: 0.5 }] },
  },
}

export const slopes: PixelTheme = {
  id: 'slopes',
  name: 'Pixel Slopes',
  about: 'A ski slope at dusk with jumps, a chairlift and strict judges',
  swatches: ['#1a1e34', '#57506f', '#e8b39c', '#6f94b5', '#eef3fb'],
  scene: SCENE,
  alt: 'A pixel-art ski slope at dusk: small orange mascots race down a hill, jump off a ramp in front of three judges, ride a chairlift and drink cocoa by a lodge',
  look: {
    colors: theme,
    backdrop: { scene: 'slopes', glass: { blur: 12, tint: '#161a2b', opacity: 0.55 } },
    overrideColorScheme: 'dark',
  },
  style,
  sound,
  problems,
}
