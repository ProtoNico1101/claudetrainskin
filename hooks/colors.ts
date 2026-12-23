import { makeColors } from './make-colors.js'

const ROLES = {
  accent: '#c9973f', // polished brass
  danger: '#c8452f', // stop signal red
  success: '#5f9a5a', // clear signal green
  warning: '#d99a2b', // caution lamp amber
  pro: '#8a6fa8', // twilight violet
} as const

// Night: coal smoke, brass fittings and lamp-lit timetable paper.
export const night = makeColors({
  label: 'Night Line (night)',
  only: 'dark',
  roles: ROLES,
  dark: {
    gray: {
      anchors: {
        'surface-0': '#15110d',
        'surface-1': '#1c1712',
        'surface-2': '#231d17',
        'surface-3': '#29221b',
        'text-primary': '#f1e6cf',
        'text-secondary': '#d2c3a5',
        'text-muted': '#ab9b7c',
      },
    },
  },
})

// Day: a printed timetable in a sunny station office.
export const day = makeColors({
  label: 'Night Line (day)',
  only: 'light',
  roles: ROLES,
  light: {
    gray: {
      anchors: {
        'surface-0': '#e6dbc2',
        'surface-1': '#ede4cf',
        'surface-2': '#f5efe0',
        'surface-3': '#f5efe0',
        'text-primary': '#231a10',
        'text-secondary': '#4a3d2c',
        'text-muted': '#655640',
      },
    },
  },
})
