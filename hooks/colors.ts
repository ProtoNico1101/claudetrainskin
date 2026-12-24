import { makeColors } from './make-colors.js'

const ROLES = {
  accent: '#c9973f', // polished brass
  danger: '#c8452f', // stop signal red
  success: '#5f9a5a', // clear signal green
  warning: '#d99a2b', // caution lamp amber
  pro: '#8a6fa8', // twilight violet
} as const

// Coal smoke, brass fittings and lamp-lit timetable paper, worn day and night.
export const night = makeColors({
  label: 'Night Line',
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
        'text-secondary': '#dccfb4',
        'text-muted': '#c6b797',
      },
    },
  },
})
