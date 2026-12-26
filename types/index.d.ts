/** The id of the theme that is on, or `default` for the app's own look. */
export type ThemeId = string

declare module 'claude-code' {
  interface PluginState {
    'pixel-themes': {
      current: ThemeId
      /** Whether anything in the backdrop moves. */
      motion: boolean
      /** Whether the backdrop answers the mouse. */
      mouse: boolean
      /** Whether the two switches also stand over the message box. */
      bar: boolean
      /** The season unfolded in the panel, `auto` for the current theme's, or empty for none. */
      unfolded: string
    }
  }
}
