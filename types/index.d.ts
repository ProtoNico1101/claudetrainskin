/** The sun as the Backdrop last needs it; written every few minutes. */
export type SkyState = { alt: number; dayFrac: number; isUp: boolean; at: number }

declare module 'claude-code' {
  interface PluginState {
    'night-line': { sky: Shaped<SkyState> }
  }
}
