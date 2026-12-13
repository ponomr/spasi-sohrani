import { test, expect } from 'claude-code/testing'

const BAND = {
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

const RUN = { args: '', origin: { kind: 'plugin', name: 'spasi-sohrani' }, presentation: { isFullscreen: false, columns: 100 } } as const

const SETS = [
  {
    command: 'spasi-sohrani',
    alts: [
      'Святитель Исидор Севильский',
      'Апостол Иоанн Богослов',
      'Святитель Феофан Затворник',
      'Архангел Гавриил',
      'Святые Кирилл и Мефодий',
      'Преподобный Иоанн Дамаскин',
      'Святой Франциск Сальский',
    ],
  },
  {
    command: 'spasi-vibe',
    alts: ['Линус Торвальдс', 'Стив Джобс', 'Билл Гейтс', 'Илон Маск', 'Сэм Альтман', 'Дарио Амодеи', 'Андрей Карпаты'],
  },
]

test('each command toggles its seven centered icons above the prompt', async ($, on) => {
  on('fs.read', async () => ({ value: { base64: 'AAAA' } }))
  on('ui.render', async ($, e) => {
    const { Box } = $.ui.resolve(e)

    return <Box />
  })

  for (const surface of ['terminal', 'desktop'] as const) {
    const leaf = surface === 'terminal' ? 'Image' : 'Svg'
    const alts = async () => {
      const ui = await $.ui.mount({ plugin: 'spasi-sohrani', surface, ...BAND })
      const icons = await ui.findAll({ type: leaf })
      const boxes = await ui.findAll({ type: 'Box' })
      if (icons.length > 0) {
        expect(boxes.some(box => box.props.justifyContent === 'center')).toBe(true)
        if (surface === 'desktop') {
          expect(icons[0]?.props.height).toBe(90)
        }
      }
      await ui.unmount()

      return icons.map(icon => icon.props.alt)
    }

    expect(await alts()).toEqual([])
    for (const set of SETS) {
      await $.command.run({ ...RUN, command: set.command })
      expect(await alts()).toEqual(set.alts)
    }
    // The second set replaced the first; its command again hides it.
    await $.command.run({ ...RUN, command: 'spasi-vibe' })
    expect(await alts()).toEqual([])
  }
})

test('terminal images respect the available rows and fixed width', async $ => {
  await $.command.run({ ...RUN, command: 'spasi-sohrani' })
  for (const [maxRows, rows] of [[0, 1], [2, 2], [10, 5]] as const) {
    const ui = await $.ui.mount({
      plugin: 'spasi-sohrani', surface: 'terminal', ...BAND, props: { ...BAND.props, maxRows },
    })
    const icons = await ui.findAll({ type: 'Image' })
    expect(icons[0]?.props.rows).toBe(rows)
    expect(icons[0]?.props.columns).toBe(10)
    await ui.unmount()
  }
})

test('desktop remount reuses the seven JPEG sources', async ($, on) => {
  let reads = 0
  on('fs.read', async () => {
    reads++
    return { value: { base64: 'AAAA' } }
  })
  await $.command.run({ ...RUN, command: 'spasi-vibe' })
  for (let i = 0; i < 2; i++) {
    const ui = await $.ui.mount({ plugin: 'spasi-sohrani', surface: 'desktop', ...BAND })
    const icons = await ui.findAll({ type: 'Svg' })
    expect(icons.length).toBe(7)
    expect(reads).toBe(7)
    await ui.unmount()
  }
})
