import { atom, read, update } from 'claude-code'
import type { EngineInterface, PromptAutocompleteSuggestion, Register } from 'claude-code'

import { SEASONS, THEMES } from './themes'
import type { PixelTheme, Season } from './themes/types'

const COMMAND = 'pixel'
const PANE = 'pixel-themes'
const TITLE = 'Pixel Themes'
const SAVED = 'theme'
const PLAIN = 'default'
const FIRST = THEMES[0]?.id ?? PLAIN

const current = atom({ plugin: 'pixel-themes', key: 'current' } as const, FIRST)

// Both start on, and are kept across sessions beside the theme.
const motion = atom({ plugin: 'pixel-themes', key: 'motion' } as const, true)
const mouse = atom({ plugin: 'pixel-themes', key: 'mouse' } as const, true)

// Off until asked for: the panel and the commands do the same.
const bar = atom({ plugin: 'pixel-themes', key: 'bar' } as const, false)

// The season unfolded in the panel: AUTO follows the theme that is on.
const AUTO = 'auto'
const unfolded = atom({ plugin: 'pixel-themes', key: 'unfolded' } as const, AUTO)

const FILLED = SEASONS.filter(season => season.themes.length > 0)

// What /pixel takes besides a season and a theme.
const EXTRAS = [
  { text: PLAIN, description: 'Claude’s own look' },
  { text: 'animations', description: 'Turn all motion on or off' },
  { text: 'cursor', description: 'Turn the cursor effect on or off' },
  { text: 'buttons', description: 'Show or hide the quick buttons' },
]

const names = (season: Season) => season.themes.map(one => one.id).join(', ')

// The slash menu lists whole commands and narrows them letter by letter, on desktop
// too, so each choice is also a command: /pixel-christmas, /pixel-christmas-cabin.
const MENU = [
  ...FILLED.map(one => ({ name: `${COMMAND}-${one.id}`, description: `${one.name} themes: ${names(one)}` })),
  ...FILLED.flatMap(season =>
    season.themes.map(one => ({ name: `${COMMAND}-${season.id}-${one.id}`, description: `${one.name}: ${one.about}` })),
  ),
  ...EXTRAS.map(one => ({ name: `${COMMAND}-${one.text}`, description: one.description })),
]

// The same after a space, for the terminal: desktop asks no plugin there. `before` is what stands ahead of the word being
// typed, and taking a row writes its text over that word. The app asks only while
// there is a word, so a finished season offers its themes before the space.
const complete = (before: string, token: string): PromptAutocompleteSuggestion[] => {
  const typed = token.toLowerCase()
  const [command, seasonId, ...rest] = before.toLowerCase().split(/\s+/).filter(word => word !== '')

  if (command !== `/${COMMAND}` || rest.length > 0) {
    return []
  }
  const themes = (season: Season, prefix: string) =>
    season.themes.map(one => ({ text: `${prefix}${one.id}`, description: `${one.name}: ${one.about}` }))

  if (seasonId !== undefined) {
    const season = FILLED.find(one => one.id === seasonId)

    return season === undefined ? [] : themes(season, '').filter(row => row.text.startsWith(typed) && row.text !== typed)
  }
  const whole = FILLED.find(one => one.id === typed)

  if (whole !== undefined) {
    return themes(whole, `${whole.id} `)
  }
  const seasons = FILLED.map(one => ({ text: one.id, description: `${one.name}: ${names(one)}` }))
  // A theme's own name is enough: it completes to its season and name.
  const direct = typed === '' ? [] : FILLED.flatMap(one => themes(one, `${one.id} `).filter(row => row.text.slice(one.id.length + 1).startsWith(typed)))

  return [...[...seasons, ...EXTRAS].filter(row => row.text.startsWith(typed) && row.text !== typed), ...direct]
}

const find = (id: string) => THEMES.find(one => one.id === id)

const paint = async ($: EngineInterface, id: string) => {
  const theme = find(id)

  if (theme === undefined) {
    return
  }
  const unpainted = theme.problems.find(line => line.startsWith("Desktop won't paint"))

  if (unpainted !== undefined) {
    $.ui.log(unpainted)
  }

  try {
    await $.theme.set({ ...theme.look, style: theme.style, sound: theme.sound })
  } catch (error) {
    // An older build takes no style or sound, and refuses the whole set.
    $.ui.log(String(error))
    await $.theme.set(theme.look)
  }
}

// On a person's ask only: a clear takes down any mod's theme.
const choose = async ($: EngineInterface, id: string) => {
  await (id === PLAIN ? $.theme.clear() : paint($, id))
  await update($, current, () => id)
  await $.store.set(SAVED, id)
}

// The backdrop and the panel read these, so a change redraws both.
const flipMotion = async ($: EngineInterface) => {
  const isOn = !(await read($, motion))
  await update($, motion, () => isOn)
  await $.store.set('motion', isOn)

  return isOn
}

const flipMouse = async ($: EngineInterface) => {
  const isOn = !(await read($, mouse))
  await update($, mouse, () => isOn)
  await $.store.set('mouse', isOn)

  return isOn
}

const flipBar = async ($: EngineInterface) => {
  const isOn = !(await read($, bar))
  await update($, bar, () => isOn)
  await $.store.set('bar', isOn)

  return isOn
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const saved = await $.store.get(SAVED)
    // A theme since removed from the set falls back to the first one.
    const id = typeof saved === 'string' && (saved === PLAIN || find(saved)) ? saved : FIRST

    await update($, current, () => id)
    const isMoving = (await $.store.get('motion')) !== false
    const isAnswering = (await $.store.get('mouse')) !== false
    await update($, motion, () => isMoving)
    await update($, mouse, () => isAnswering)
    const isShown = (await $.store.get('bar')) === true
    await update($, bar, () => isShown)
    await paint($, id)
    await $.command.register({
      name: COMMAND,
      description: 'Open the panel with every theme and setting',
      argumentHint: '[season] [theme]',
      immediate: true,
    })

    for (const one of MENU) {
      await $.command.register({ ...one, immediate: true })
    }

    return next(e)
  })

  on('command.run', { command: /^pixel(-|$)/ }, async ($, e, next) => {
    // Another mod's command may start the same way.
    if (e.command !== COMMAND && !MENU.some(one => one.name === e.command)) {
      return next(e)
    }
    // /pixel-christmas-cabin says the same as /pixel christmas cabin.
    const words = `${e.command.slice(COMMAND.length).replaceAll('-', ' ')} ${e.args}`.toLowerCase().split(/\s+/).filter(word => word !== '')
    const season = SEASONS.find(one => one.id === words[0])
    const id = (season === undefined ? words : words.slice(1)).join(' ')

    if (season !== undefined && season.themes.length === 0) {
      return { text: `There are no ${season.name} themes yet.` }
    }

    // A season alone changes nothing: it shows what there is to pick from.
    if (season !== undefined && id === '') {
      await update($, unfolded, () => season.id)
      await $.ui.open({ id: PANE, title: TITLE })

      return { text: `${season.name} themes: ${names(season)}. Pick one in the panel, or type /pixel-${season.id}-${season.themes[0]?.id}.` }
    }

    if (season !== undefined && !season.themes.some(one => one.id === id)) {
      return { text: `There is no “${id}” in ${season.name}. Try: ${names(season)}.` }
    }

    if (id === '') {
      await update($, unfolded, () => AUTO)
      await $.ui.open({ id: PANE, title: TITLE })

      return { text: 'The Pixel Themes panel is open.' }
    }

    if (id === 'animations') {
      return { text: (await flipMotion($)) ? 'Animations are on.' : 'Animations are off. The scene stands still.' }
    }

    if (id === 'cursor') {
      const isOn = await flipMouse($)
      const isStill = isOn && !(await read($, motion))

      return {
        text: isStill
          ? 'The cursor effect is on, but it rests until animations are on too: /pixel animations.'
          : `The cursor effect is ${isOn ? 'on' : 'off'}.`,
      }
    }

    if (id === 'buttons') {
      const isShown = await flipBar($)
      const isPlain = isShown && (await read($, current)) === PLAIN

      return {
        text: isPlain
          ? 'The buttons will show once a theme is on.'
          : isShown
            ? 'The buttons are above the message box.'
            : 'The buttons are hidden. The /pixel panel and commands still work.',
      }
    }

    if (id !== PLAIN && find(id) === undefined) {
      return { text: `There is no “${id}”. Try: ${[...FILLED, ...THEMES].map(one => one.id).join(', ')}, ${EXTRAS.map(one => one.text).join(', ')}.` }
    }
    await choose($, id)

    return { text: `Theme: ${find(id)?.name ?? 'Claude’s default look'}.` }
  })

  on('prompt.autocomplete', { text: /^\s*\/pixel(\s|$)/i }, async (_, e, next) => {
    const { suggestions } = await next(e)

    return { suggestions: [...suggestions, ...complete(e.text.slice(0, e.start), e.token)] }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const now = await read($, current)
    const isMoving = await read($, motion)
    const isAnswering = await read($, mouse)
    const isShown = await read($, bar)
    const isPlain = now === PLAIN
    const picked = await read($, unfolded)
    const own = FILLED.find(season => season.themes.some(one => one.id === now)) ?? FILLED[0]
    const open = picked === AUTO ? own?.id : picked
    const switches = [
      { key: 'motion', name: 'Animations', about: isPlain ? 'Applies once a theme is on' : isMoving ? 'Everything in the scene moves' : 'The scene stands still', isOn: isMoving },
      { key: 'mouse', name: 'Cursor effect', about: isPlain ? 'Applies once a theme is on' : !isMoving ? 'Works only with animations on' : isAnswering ? 'The scene answers the mouse' : 'The scene ignores the mouse', isOn: isAnswering },
      { key: 'bar', name: 'Quick buttons', about: isShown ? (isPlain ? 'Shown once a theme is on' : 'Shown above the message box') : 'Hidden: use this panel or the commands', isOn: isShown },
    ] as const
    const row = (one: Pick<PixelTheme, 'id' | 'name' | 'about' | 'swatches'>) => (
      <Box key={`row-${one.id}`} flexDirection="row" justifyContent="space-between" alignItems="center" gap={2}>
        <Box flexDirection="column" flexShrink={1}>
          <Text bold>{one.name}</Text>
          <Text dimColor>{one.about}</Text>
          {one.swatches.length > 0 && (
            <Box flexDirection="row">
              {one.swatches.map(color => (
                <Box width={3} height={1} backgroundColor={color} />
              ))}
            </Box>
          )}
        </Box>
        {one.id === now ? (
          <Text dimColor>On</Text>
        ) : (
          <Button key={`use-${one.id}`} label="Use" onPress={() => choose($, one.id)} />
        )}
      </Box>
    )

    return (
      <Box flexDirection="column" gap={1}>
        <Text dimColor>Settings</Text>
        {switches.map(one => (
          <Box key={`row-${one.key}`} flexDirection="row" justifyContent="space-between" alignItems="center" gap={2}>
            <Box flexDirection="column" flexShrink={1}>
              <Text bold>{one.name}</Text>
              <Text dimColor>{one.about}</Text>
            </Box>
            <Button
              key={`flip-${one.key}`}
              label={one.key === 'bar' ? (one.isOn ? 'Hide' : 'Show') : one.isOn ? 'Turn off' : 'Turn on'}
              onPress={async () => {
                await (one.key === 'motion' ? flipMotion($) : one.key === 'mouse' ? flipMouse($) : flipBar($))
              }}
            />
          </Box>
        ))}
        <Text dimColor>Themes</Text>
        {row({ id: PLAIN, name: 'Default', about: 'Claude’s own look', swatches: [] })}
        {FILLED.map(season => (
          <Box key={`season-${season.id}`} flexDirection="column" gap={1}>
            <Button key={`fold-${season.id}`} plain onPress={() => update($, unfolded, () => (season.id === open ? '' : season.id))}>
              {`${season.id === open ? '▾' : '▸'} ${season.name} (${season.themes.length})`}
            </Button>
            {season.id === open && season.themes.map(row)}
          </Box>
        ))}
      </Box>
    )
  })

  // The two switches, as the app's own buttons over the message box. A mod has no
  // place in the title bar, and a float beside the box can't reach the window's top.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || e.props.hasSurvey || !(await read($, bar)) || (await read($, current)) === PLAIN) {
      return next(e)
    }
    const isMoving = await read($, motion)
    const isAnswering = await read($, mouse)
    const { Box, Button } = $.ui.resolve(e)

    return (
      <Box width="100%" justifyContent="flex-end" gap="xs">
        <Button key="bar-motion" plain dimColor={!isMoving} onPress={() => flipMotion($)}>
          {isMoving ? '❄ Animations: on' : '❄ Animations: off'}
        </Button>
        <Button key="bar-mouse" plain dimColor={!isAnswering} onPress={() => flipMouse($)}>
          {isAnswering ? '↖ Cursor: on' : '↖ Cursor: off'}
        </Button>
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    const theme = e.props.plugin === 'pixel-themes' ? find(e.props.scene) : undefined

    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || theme === undefined) {
      return next(e)
    }

    const { Shader, Svg } = $.ui.resolve(e)

    const drawing = <Svg source={theme.scene} alt={theme.alt} />

    const values = { motion: (await read($, motion)) ? 1 : 0, mouse: (await read($, mouse)) ? 1 : 0 }

    // A shader's file has to be spelled out in its element, so each theme that
    // has one gets a case here.
    switch (theme.id) {
      case 'village':
        return (
          <Shader module="./themes/christmas/village/magic.ts" values={values}>
            {drawing}
          </Shader>
        )
      case 'cabin':
        return (
          <Shader module="./themes/christmas/cabin/magic.ts" values={values}>
            {drawing}
          </Shader>
        )
      case 'slopes':
        return (
          <Shader module="./themes/christmas/slopes/magic.ts" values={values}>
            {drawing}
          </Shader>
        )
      case 'workshop':
        return (
          <Shader module="./themes/christmas/workshop/magic.ts" values={values}>
            {drawing}
          </Shader>
        )
      case 'market':
        return (
          <Shader module="./themes/christmas/market/magic.ts" values={values}>
            {drawing}
          </Shader>
        )
      case 'pole':
        return (
          <Shader module="./themes/christmas/pole/magic.ts" values={values}>
            {drawing}
          </Shader>
        )
      case 'train':
        return (
          <Shader module="./themes/christmas/train/magic.ts" values={values}>
            {drawing}
          </Shader>
        )
    }

    return drawing
  })
}
