import { autumn } from './autumn'
import { christmas } from './christmas'
import { spring } from './spring'
import { summer } from './summer'
import type { PixelTheme, Season } from './types'
import { winter } from './winter'

// In the panel's order. A season without themes stays out of sight.
// To add a theme: make a folder in its season's folder and list it in that index.ts.
export const SEASONS: readonly Season[] = [
  { id: 'christmas', name: 'Christmas', themes: christmas },
  { id: 'winter', name: 'Winter', themes: winter },
  { id: 'spring', name: 'Spring', themes: spring },
  { id: 'summer', name: 'Summer', themes: summer },
  { id: 'autumn', name: 'Autumn', themes: autumn },
]

// The first one is what a new install starts with.
export const THEMES: readonly PixelTheme[] = SEASONS.flatMap(season => season.themes)
