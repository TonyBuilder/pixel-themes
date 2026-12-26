import { expect, mock, test } from 'claude-code/testing'
import type { On, PromptAutocompleteInput, PromptAutocompleteResult } from 'claude-code'

import { SEASONS, THEMES } from './themes'

const PANE = {
  plugin: 'pixel-themes',
  surface: 'desktop',
  component: 'Pane',
  requestId: 'pixel-themes',
  props: {
    title: 'Pixel Themes',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

// Stands for the engine, and keeps what the theme was set to.
const engine = (on: On, saved: Record<string, unknown> = {}, listed: string[] = []) => {
  const log: string[] = []
  mock.store(on, saved)
  on('command.register', (_, e) => {
    listed.push(e.name)
    return { value: { command: e.name } }
  })
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('theme.set', (_, e) => {
    const isWhole = e.style !== undefined && e.sound !== undefined
    log.push(`${e.backdrop && 'scene' in e.backdrop ? e.backdrop.scene : '?'}${isWhole ? '' : ' (bare)'}`)
    return { value: { isDrawn: false, reason: 'test' } }
  })
  on('theme.clear', () => {
    log.push('clear')
    return { value: { isDrawn: false, reason: 'test' } }
  })
  return log
}

const run = (args: string, command = 'pixel') =>
  ({ command, args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } }) as const

test('a first session starts with the first theme', async ($, on) => {
  const log = engine(on)
  await $.session.start(START)
  expect(log).toEqual(['village'])
})

test('the plain look is remembered, and clears nothing at the start', async ($, on) => {
  const log = engine(on, { theme: 'default' })
  await $.session.start(START)
  expect(log).toEqual([])
})

test('a saved theme that is gone falls back to the first', async ($, on) => {
  const log = engine(on, { theme: 'removed' })
  await $.session.start(START)
  expect(log).toEqual(['village'])
})

test('the command switches, saves, and refuses a wrong name', async ($, on) => {
  const log = engine(on)
  await $.session.start(START)
  await $.command.run(run('default'))
  await $.session.start(START)
  expect(log).toEqual(['village', 'clear'])
  await $.command.run(run(' VILLAGE '))
  expect(log).toEqual(['village', 'clear', 'village'])
  const wrong = await $.command.run(run('nowhere'))
  expect(JSON.stringify(wrong)).toMatch(/There is no/)
  expect(log.length).toBe(3)
})

test('the panel switches and marks what is on', async ($, on) => {
  const log = engine(on)
  await $.session.start(START)
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'use-default' })
  expect(log).toEqual(['village', 'clear'])
  expect(await ui.find({ key: 'use-default' })).toBeUndefined()
  await ui.press({ key: 'use-village' })
  expect(log).toEqual(['village', 'clear', 'village'])
  await ui.unmount()
})

test('every theme draws its own scene, short enough for desktop', async $ => {
  for (const theme of THEMES) {
    const ui = await $.ui.mount({
      plugin: 'pixel-themes',
      surface: 'desktop',
      component: 'Backdrop',
      props: { scene: theme.id, plugin: 'pixel-themes', glass: false },
    })
    expect((await ui.find({ type: 'Svg' }))?.props.source).toBe(theme.scene)
    expect(theme.scene.length < 110_000).toBe(true)
    expect(theme.look.backdrop && 'scene' in theme.look.backdrop && theme.look.backdrop.scene).toBe(theme.id)
    expect(theme.problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
    await ui.unmount()
  }
  expect(new Set(THEMES.map(one => one.id)).size).toBe(THEMES.length)
})

test('every theme has its own moving layer over the drawing', async $ => {
  for (const { id, season } of SEASONS.flatMap(one => one.themes.map(theme => ({ id: theme.id, season: one.id })))) {
    const ui = await $.ui.mount({
      plugin: 'pixel-themes',
      surface: 'desktop',
      component: 'Backdrop',
      props: { scene: id, plugin: 'pixel-themes', glass: false },
    })
    expect((await ui.find({ type: 'Shader' }))?.props.module).toBe(`hooks/themes/${season}/${id}/magic.ts`)
    await ui.unmount()
  }
})

test('a second theme can be picked by command or in the panel, and is remembered', async ($, on) => {
  const log = engine(on)
  await $.session.start(START)
  await $.command.run(run('cabin'))
  await $.session.start(START)
  expect(log).toEqual(['village', 'cabin', 'cabin'])
  const ui = await $.ui.mount(PANE)
  expect(await ui.find({ key: 'use-cabin' })).toBeUndefined()
  await ui.press({ key: 'use-village' })
  await ui.press({ key: 'use-cabin' })
  expect(log).toEqual(['village', 'cabin', 'cabin', 'village', 'cabin'])
  await ui.unmount()
})

const BACK = {
  plugin: 'pixel-themes',
  surface: 'desktop',
  component: 'Backdrop',
  props: { scene: 'village', plugin: 'pixel-themes', glass: false },
} as const

test('switches change values alone: the drawing and its layer are never swapped', async ($, on) => {
  engine(on)
  await $.session.start(START)
  const back = await $.ui.mount(BACK)
  const pane = await $.ui.mount(PANE)
  const layer = async () => (await back.find({ type: 'Shader' }))?.props
  const drawing = async () => (await back.find({ type: 'Svg' }))?.props.source
  const before = { module: (await layer())?.module, drawing: await drawing() }
  expect((await layer())?.values).toEqual({ motion: 1, mouse: 1 })
  await pane.press({ key: 'flip-motion' })
  expect((await layer())?.values).toEqual({ motion: 0, mouse: 1 })
  expect({ module: (await layer())?.module, drawing: await drawing() }).toEqual(before)
  await $.session.start(START)
  expect((await layer())?.values).toEqual({ motion: 0, mouse: 1 })
  await $.command.run(run('animations'))
  await $.command.run(run('cursor'))
  expect((await layer())?.values).toEqual({ motion: 1, mouse: 0 })
  await $.session.start(START)
  expect((await layer())?.values).toEqual({ motion: 1, mouse: 0 })
  await pane.press({ key: 'flip-mouse' })
  expect((await layer())?.values).toEqual({ motion: 1, mouse: 1 })
  await back.unmount()
  await pane.unmount()
})

const BAR = {
  plugin: 'pixel-themes',
  surface: 'desktop',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 90, scroll: { offset: 0, bodyRows: 9 }, view: {} },
} as const

test('the buttons over the message box flip and say what is on', async ($, on) => {
  engine(on)
  await $.session.start(START)
  const back = await $.ui.mount(BACK)
  const bar = await $.ui.mount(BAR)
  const values = async () => (await back.find({ type: 'Shader' }))?.props.values
  expect(await bar.find({ type: 'Button' })).toBeUndefined()
  await $.command.run(run('buttons'))
  expect((await bar.find({ key: 'bar-motion' }))?.text).toContain('Animations: on')
  await bar.press({ key: 'bar-motion' })
  expect(await values()).toEqual({ motion: 0, mouse: 1 })
  expect((await bar.find({ key: 'bar-motion' }))?.text).toContain('Animations: off')
  await bar.press({ key: 'bar-mouse' })
  expect(await values()).toEqual({ motion: 0, mouse: 0 })
  expect((await bar.find({ key: 'bar-mouse' }))?.text).toContain('Cursor: off')
  await bar.press({ key: 'bar-motion' })
  await bar.press({ key: 'bar-mouse' })
  expect(await values()).toEqual({ motion: 1, mouse: 1 })
  await $.command.run(run('default'))
  expect(await bar.find({ type: 'Button' })).toBeUndefined()
  await bar.unmount()
  await back.unmount()
})

test('the buttons stay hidden until shown, and it is remembered', async ($, on) => {
  engine(on)
  await $.session.start(START)
  const bar = await $.ui.mount(BAR)
  const pane = await $.ui.mount(PANE)
  expect(await bar.find({ type: 'Button' })).toBeUndefined()
  await pane.press({ key: 'flip-bar' })
  await $.session.start(START)
  expect(await bar.find({ key: 'bar-motion' })).toBeDefined()
  await $.command.run(run('buttons'))
  await $.session.start(START)
  expect(await bar.find({ type: 'Button' })).toBeUndefined()
  await bar.unmount()
  await pane.unmount()
})

test('a season and a theme turn it on, a season alone lists its themes', async ($, on) => {
  const log = engine(on)
  await $.session.start(START)
  await $.command.run(run('christmas  Cabin'))
  expect(log).toEqual(['village', 'cabin'])
  expect(JSON.stringify(await $.command.run(run('christmas')))).toContain('village, cabin')
  expect(JSON.stringify(await $.command.run(run('christmas nowhere')))).toContain('in Christmas')
  for (const season of SEASONS.filter(one => one.themes.length === 0)) {
    const answer = await $.command.run(run(season.id))
    expect(JSON.stringify(answer)).toContain(`no ${season.name} themes yet`)
  }
  expect(log.length).toBe(2)
})

test('the slash menu has a command for every choice, and each one works', async ($, on) => {
  const listed: string[] = []
  on('command.run', () => ({ text: 'not ours' }))
  const log = engine(on, {}, listed)
  await $.session.start(START)
  for (const season of SEASONS) {
    expect(listed.includes(`pixel-${season.id}`)).toBe(season.themes.length > 0)
    for (const { id } of season.themes) {
      // A dash would split the id in two.
      expect(id).toMatch(/^[a-z0-9]+$/)
      expect(listed).toContain(`pixel-${season.id}-${id}`)
      await $.command.run(run('', `pixel-${season.id}-${id}`))
      expect(log.at(-1)).toBe(id)
    }
  }
  const count = log.length
  expect(JSON.stringify(await $.command.run(run('', 'pixel-christmas')))).toContain('village, cabin')
  expect(JSON.stringify(await $.command.run(run('', 'pixel-animations')))).toContain('Animations are off')
  expect(log.length).toBe(count)
  expect(JSON.stringify(await $.command.run(run('', 'pixel-other')))).toContain('not ours')
  await $.command.run(run('', 'pixel-default'))
  expect(log.at(-1)).toBe('clear')
})

test('after a space, /pixel offers seasons, then their themes', async ($, on) => {
  on('prompt.autocomplete', () => ({ suggestions: [] }))
  // The engine raises this one itself, so its types leave the call out.
  const prompt = $.prompt as unknown as { autocomplete: (e: PromptAutocompleteInput) => Promise<PromptAutocompleteResult> }
  const rows = async (text: string) => {
    const start = text.search(/\S+$/)
    const { suggestions } = await prompt.autocomplete({ text, cursor: text.length, start, token: text.slice(start) })
    return suggestions.map(one => text.slice(0, start) + one.text)
  }
  const all = (SEASONS[0]?.themes ?? []).map(one => `/pixel christmas ${one.id}`)
  expect(await rows('/pixel chr')).toEqual(['/pixel christmas'])
  expect(await rows('/pixel christmas')).toEqual(all)
  expect(await rows('/pixel christmas c')).toEqual(['/pixel christmas cabin'])
  expect(await rows('/pixel christmas cabin')).toEqual([])
  expect(await rows('/pixel tr')).toEqual(['/pixel christmas train'])
  expect(await rows('/pixels chr')).toEqual([])
  expect(await rows('tell me about /pixel chr')).toEqual([])
})

test('the panel unfolds one season, the current one first', async ($, on) => {
  const log = engine(on)
  await $.session.start(START)
  const ui = await $.ui.mount(PANE)
  const cabin = () => ui.find({ key: 'use-cabin' })
  expect(await cabin()).toBeDefined()
  await ui.press({ key: 'fold-christmas' })
  expect(await cabin()).toBeUndefined()
  expect(await ui.find({ key: 'flip-motion' })).toBeDefined()
  await ui.press({ key: 'fold-christmas' })
  expect(await cabin()).toBeDefined()
  await ui.press({ key: 'fold-christmas' })
  await $.command.run(run(''))
  expect(await cabin()).toBeDefined()
  await ui.press({ key: 'use-default' })
  expect(await ui.find({ key: 'flip-motion' })).toBeDefined()
  expect(log).toEqual(['village', 'clear'])
  await ui.unmount()
})

test('the panel lists the seasons that have themes', async ($, on) => {
  engine(on)
  await $.session.start(START)
  const ui = await $.ui.mount(PANE)
  for (const season of SEASONS) {
    const isListed = (await ui.find({ key: `season-${season.id}` })) !== undefined
    expect(isListed).toBe(season.themes.length > 0)
  }
  await ui.unmount()
})

test('no word for /pixel means two things', () => {
  const words = [...SEASONS.map(one => one.id), ...THEMES.map(one => one.id), 'default', 'animations', 'cursor', 'buttons']
  expect(new Set(words).size).toBe(words.length)
})
