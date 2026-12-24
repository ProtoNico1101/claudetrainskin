import { atom, read, update } from 'claude-code'
import type { Register, ThemeSetArgs, ThemeSound, ThemeStyle, ThemeMessageRule, EngineInterface } from 'claude-code'

import { night } from './colors'
import { buildScene } from './scene'
import { resolvePlace, sunAt, type Place } from './sun'
import type { SkyState } from '../types'

const SCENE_ID = 'night-line'
const REFRESH_MS = 5 * 60 * 1000 // the sky moves on every five minutes

const sky = atom({ plugin: 'night-line', key: 'sky' } as const, { alt: -30, dayFrac: -1, isUp: false, at: 0 }, {
  shape: 'sky-1',
})

// ---- message styles --------------------------------------------------------------------
type Hex = `#${string}`
type Ink = Record<"paper" | "ink" | "rule" | "plate" | "plateInk" | "plateRule" | "rivet" | "tool" | "toolInk" | "toolRule", Hex>

const INK: Ink = {
  paper: '#eadcbc', ink: '#2a1f14', rule: '#8b6a3e',
  plate: '#211b15', plateInk: '#f1e6cf', plateRule: '#8a6a35', rivet: '#b8904a',
  tool: '#1c1712', toolInk: '#d2c3a5', toolRule: '#5a4628',
}

function styleFor(c: Ink): ThemeStyle {
  // The person's message: a railroad ticket with clipped corners and a ruled border.
  const ticket: ThemeMessageRule = {
    color: c.ink,
    backgroundColor: c.paper,
    fontFamily: ['mono'],
    fontSize: 14,
    lineHeight: 21,
    padding: 14,
    shadow: { y: 3, blur: 10, color: '#000000' },
    fill: {
      vector: {
        viewBox: 64,
        slice: 12,
        paths: [
          { d: 'M8 0H56A8 8 0 0 0 64 8V56A8 8 0 0 0 56 64H8A8 8 0 0 0 0 56V8A8 8 0 0 0 8 0Z', color: c.paper },
          { d: 'M10 5H54M59 10V54M54 59H10M5 54V10', strokeWidth: 1, color: c.rule },
        ],
      },
    },
  }
  // Claude's reply: a timetable plate with a brass rule and corner rivets.
  const plate: ThemeMessageRule = {
    color: c.plateInk,
    backgroundColor: c.plate,
    padding: 16,
    fill: {
      vector: {
        viewBox: 48,
        slice: 12,
        paths: [
          { d: 'M0 2Q0 0 2 0H46Q48 0 48 2V46Q48 48 46 48H2Q0 48 0 46Z', color: c.plate },
          { d: 'M1.5 3V45Q1.5 46.5 3 46.5H45Q46.5 46.5 46.5 45V3Q46.5 1.5 45 1.5H3Q1.5 1.5 1.5 3Z', strokeWidth: 1.2, color: c.plateRule },
          {
            d: 'M4 6A2 2 0 1 0 8 6A2 2 0 1 0 4 6ZM40 6A2 2 0 1 0 44 6A2 2 0 1 0 40 6ZM4 42A2 2 0 1 0 8 42A2 2 0 1 0 4 42ZM40 42A2 2 0 1 0 44 42A2 2 0 1 0 40 42Z',
            color: c.rivet,
          },
        ],
      },
    },
  }
  return {
    Text: { fontFamily: ['serif'], fontSize: 15, lineHeight: 23 },
    Heading: { fontFamily: ['serif'], fontWeight: 'bold', letterSpacing: 1 },
    UserMessage: [
      { ...ticket, rotate: -0.6 },
      { ...ticket, rotate: 0.5 },
    ],
    AssistantMessage: plate,
    ToolUse: {
      color: c.toolInk,
      fontFamily: ['mono'],
      backgroundColor: c.tool,
      borderColor: c.toolRule,
      borderWidth: 1,
      radius: 4,
      paddingX: 10,
      paddingY: 4,
    },
  }
}

// Cues only, no ambience: steam, rail clicks, a distant whistle and a crossing bell.
const SOUND: ThemeSound = {
  cues: {
    send: { layers: [{ wave: 'pink', gain: 0.3, attack: 0.01, release: 0.28, filter: { type: 'lowpass', hz: 900, to: 300 } }] },
    tool: { layers: [{ wave: 'white', gain: 0.1, attack: 0.002, release: 0.04, filter: { type: 'bandpass', hz: 2400 } }] },
    compact: { layers: [{ wave: 'brown', gain: 0.3, attack: 0.05, release: 1.4, filter: { type: 'lowpass', hz: 700, to: 180 } }] },
    done: {
      reverb: 0.4,
      layers: [
        { wave: 'triangle', notes: ['A4', 'C#5', 'E5'], gain: 0.22, attack: 0.18, release: 1.2, glide: -0.6, filter: { type: 'lowpass', hz: 2200 } },
      ],
    },
    ask: { reverb: 0.25, layers: [{ wave: 'bell', notes: ['E5', 'E5'], step: 0.38, gain: 0.22, release: 0.6 }] },
    error: { layers: [{ wave: 'saw', notes: ['A2', 'F2'], step: 0.22, gain: 0.2, release: 0.35, filter: { type: 'lowpass', hz: 600 } }] },
    click: { layers: [{ wave: 'bell', notes: ['C5', 'D5', 'E5', 'G5', 'A5'], gain: 0.18, release: 0.5 }] },
  },
}

// The app stays coal-and-brass dark around the clock; only the backdrop's sky follows the sun.
// The glass is more solid while the sun is up, so muted text stays readable over a bright sky.
function lookFor(isDay: boolean, withExtras: boolean): ThemeSetArgs {
  const backdrop = { scene: SCENE_ID, glass: { blur: 14, tint: '#15110d', opacity: isDay ? 0.84 : 0.74 } } as const
  const base: ThemeSetArgs = { colors: night.theme, backdrop, overrideColorScheme: 'dark' }
  return withExtras ? { ...base, style: styleFor(INK), sound: SOUND } : base
}

async function applyLook($: EngineInterface, isDay: boolean): Promise<void> {
  const unpainted = night.problems.find(line => line.startsWith("Desktop won't paint"))
  if (unpainted !== undefined) $.ui.toast(`Night Line: ${unpainted}`)

  try {
    const set = await $.theme.set(lookFor(isDay, true))
    if (!set.isDrawn) $.ui.status(`Night Line not drawn: ${set.reason}`)
  } catch (error) {
    $.ui.log(`Night Line: full theme refused (${String(error)}); retrying with colors and backdrop only.`)
    try {
      await $.theme.set(lookFor(isDay, false))
    } catch (fallbackError) {
      $.ui.log(`Night Line: fallback theme also refused: ${String(fallbackError)}`)
      $.ui.toast(`Night Line could not be applied: ${String(fallbackError)}`)
    }
  }
}

// Module state: starts over at each reload, when register and session.start run again.
let place: Place = resolvePlace('', '')
let shownDay: boolean | undefined // which glass is on screen

async function tick($: EngineInterface): Promise<void> {
  const now = await $.clock.now()
  const sun = sunAt(now, place)
  const next: SkyState = { alt: sun.alt, dayFrac: sun.dayFrac, isUp: sun.isUp, at: now }
  await update($, sky, () => next)
  if (shownDay !== sun.isUp) {
    shownDay = sun.isUp
    await applyLook($, sun.isUp)
  }
}

export const register: Register = (on, options) => {
  place = resolvePlace(options.latitude, options.longitude)
  shownDay = undefined

  on('session.start', async ($, e, next) => {
    $.ui.log(`Night Line: lighting the sky for ${place.source}.`, { to: 'debug' })
    await tick($)
    $.clock.every(REFRESH_MS, () => tick($))
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== SCENE_ID) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const state = await read($, sky)
    const at = state.at > 0 ? state.at : await $.clock.now()
    const sun = state.at > 0 ? state : sunAt(at, place)
    const when = sun.isUp ? 'by day' : sun.alt > -12 ? 'at twilight' : 'at night'
    return (
      <Svg
        source={buildScene({ sun, nowSeconds: Math.floor(at / 1000) })}
        alt={`A prairie railroad ${when}, with trains taking turns crossing under telegraph wires`}
        isInteractive
      />
    )
  })
}
