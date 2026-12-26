import type { ThemeSetArgs, ThemeSound, ThemeStyle } from 'claude-code'

export type PixelTheme = {
  /** What the person types after /pixel. Also the backdrop's scene name. */
  id: string
  name: string
  about: string
  /** A few colors for the panel. */
  swatches: readonly string[]
  /** The backdrop, a whole SVG document. */
  scene: string
  alt: string
  look: ThemeSetArgs
  style?: ThemeStyle
  sound?: ThemeSound
  /** What makeColors reported. */
  problems: readonly string[]
}

export type Season = {
  /** The season's folder, and the word before its themes in /pixel. */
  id: string
  name: string
  themes: readonly PixelTheme[]
}
