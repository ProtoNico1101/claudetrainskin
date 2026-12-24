// The Night Line backdrop: a prairie railroad whose sky follows the real sun,
// with five trains taking turns. Pure vector; slow motion; every moving part has a
// resting place in plain markup for reduced motion.

import type { Sun } from './sun'
import { TRAINS, type TrainLook } from './trains'

// ---- color helpers ------------------------------------------------------------------------
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

/** Mix a toward b by t (0 = a, 1 = b). */
export function mix(a: string, b: string, t: number): string {
  const x = hexToRgb(a)
  const y = hexToRgb(b)
  const k = clamp01(t)
  const c = (i: 0 | 1 | 2) => Math.round(x[i] + (y[i] - x[i]) * k).toString(16).padStart(2, '0')
  return `#${c(0)}${c(1)}${c(2)}`
}

// ---- static pieces ------------------------------------------------------------------------
const STARS: ReadonlyArray<readonly [number, number, number, number]> = [
  [60, 40, 1.4, 1], [140, 120, 1.1, 2], [230, 60, 1.6, 3], [310, 170, 1.0, 1], [380, 90, 1.3, 2],
  [470, 30, 1.0, 3], [540, 140, 1.5, 1], [620, 70, 1.1, 2], [700, 190, 1.0, 3], [760, 50, 1.7, 1],
  [840, 130, 1.0, 2], [910, 30, 1.3, 3], [980, 160, 1.1, 1], [1050, 80, 1.5, 2], [1120, 210, 1.0, 3],
  [1180, 40, 1.2, 1], [1240, 260, 1.0, 2], [1420, 60, 1.4, 3], [1480, 200, 1.1, 1], [1550, 110, 1.6, 2],
  [90, 230, 1.0, 3], [200, 290, 1.2, 1], [420, 250, 1.0, 2], [600, 300, 1.1, 3], [880, 270, 1.0, 1],
  [1010, 320, 1.2, 2], [1370, 300, 1.0, 3], [1530, 330, 1.1, 1], [280, 20, 1.0, 2], [1290, 20, 1.0, 3],
]
const STAR_MARKUP = STARS.map(([x, y, r, g]) => `<circle class="s s${g}" cx="${x}" cy="${y}" r="${r}"/>`).join('')

const POLE_XS = [-40, 240, 520, 800, 1080, 1360, 1640]
const POLE_MARKUP = POLE_XS.map(
  x =>
    `<rect x="${x - 3}" y="380" width="6" height="200"/>` +
    `<rect x="${x - 26}" y="392" width="52" height="5"/>` +
    `<rect x="${x - 18}" y="410" width="36" height="4"/>` +
    `<circle cx="${x - 22}" cy="390" r="2.4"/><circle cx="${x + 22}" cy="390" r="2.4"/>` +
    `<circle cx="${x - 14}" cy="408" r="2"/><circle cx="${x + 14}" cy="408" r="2"/>`,
).join('')
const WIRE_MARKUP = POLE_XS.slice(0, -1)
  .map((x, i) => {
    const n = POLE_XS[i + 1] ?? x + 280
    const m = (x + n) / 2
    return (
      `<path d="M${x - 22} 390 Q${m - 22} 418 ${n - 22} 390"/>` +
      `<path d="M${x + 22} 390 Q${m + 22} 420 ${n + 22} 390"/>` +
      `<path d="M${x - 14} 408 Q${m - 14} 432 ${n - 14} 408"/>`
    )
  })
  .join('')

// Rail ties along the embankment.
let TIE_MARKUP = ''
for (let x = 0; x < 1600; x += 22) TIE_MARKUP += `<rect x="${x}" y="528" width="12" height="4"/>`

const CLOUD = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})">` +
  `<ellipse cx="0" cy="0" rx="60" ry="18"/><ellipse cx="-34" cy="-8" rx="30" ry="16"/>` +
  `<ellipse cx="18" cy="-16" rx="36" ry="22"/><ellipse cx="52" cy="-4" rx="26" ry="13"/></g>`

// ---- the train rotation --------------------------------------------------------------------
const SLOT_SECONDS = 80 // each train gets this long; the whole rotation repeats every 400 s
const CYCLE_SECONDS = SLOT_SECONDS * TRAINS.length

const STYLE = `
.s { fill: #f3ead6; }
.s1 { animation: tw 6s ease-in-out infinite alternate; }
.s2 { animation: tw 8s ease-in-out -3s infinite alternate; }
.s3 { animation: tw 11s ease-in-out -6s infinite alternate; }
@keyframes tw { from { opacity: 0.35; } to { opacity: 0.95; } }
.tr { animation-name: run; animation-duration: ${CYCLE_SECONDS}s; animation-timing-function: linear; animation-iteration-count: infinite; }
@keyframes run {
  0% { transform: translateX(-1500px); }
  22% { transform: translateX(2400px); }
  100% { transform: translateX(2400px); }
}
.p { transform-box: fill-box; transform-origin: center; animation: puff 7s ease-out infinite; }
.p2 { animation-delay: -1.4s; }
.p3 { animation-delay: -2.8s; }
.p4 { animation-delay: -4.2s; }
.p5 { animation-delay: -5.6s; }
@keyframes puff {
  from { transform: translate(0px, 0px) scale(0.35); opacity: 0.45; }
  to { transform: translate(-150px, -110px) scale(2.4); opacity: 0; }
}
.lever { transform-box: fill-box; transform-origin: center; animation: pump 1.8s ease-in-out infinite alternate; }
@keyframes pump { from { transform: rotate(-12deg); } to { transform: rotate(12deg); } }
.cl { animation-name: drift; animation-duration: 360s; animation-timing-function: linear; animation-iteration-count: infinite; }
@keyframes drift { from { transform: translateX(-500px); } to { transform: translateX(2100px); } }
.wires path { fill: none; stroke-width: 1.2; }
`

const mod = (a: number, n: number) => ((a % n) + n) % n

export type SceneInput = { sun: Sun; nowSeconds: number }

/** Builds the whole scene for the sun as it stands; cheap (one string of ~25k characters). */
export function buildScene({ sun, nowSeconds }: SceneInput): string {
  const a = sun.alt
  const L = Math.pow(clamp01((a + 8) / 16), 1.4) // 0 at night, 1 in full day
  const N = 1 - L
  const W = clamp01(1 - Math.abs(a - 1) / 10) // sunrise and sunset warmth

  // sky. Every large surface stays deep enough, noon included, for the app's light text to
  // read straight on it: there is no veil over the scene.
  const skyTop = mix(mix('#07080f', '#17406b', L), '#2e2450', W * 0.5)
  const skyMid = mix(mix('#151320', '#1d4467', L), '#5c2c46', W * 0.7)
  const skyLow = mix(mix('#2f211c', '#28485f', L), '#6e3418', W * 0.9)
  const skyHorizon = mix(mix('#432a1d', '#2f4b59', L), '#6c3714', W * 0.95)

  // land, hazier by day
  const far = mix(mix('#1c1820', '#30475f', L), '#4a3444', W * 0.3)
  const hills = mix(mix('#151217', '#34502f', L), '#3e3230', W * 0.3)
  const bank = mix('#0e0b0a', '#4d3f2e', L)
  const ballast = mix('#1a1410', '#8a7a66', L)
  const rail = mix('#4a3a2a', '#9a9a94', L)
  const ties = mix('#140f0c', '#4a3626', L)
  const ground1 = mix('#110d0b', '#344e24', L)
  const ground2 = mix('#080606', '#2a421d', L)
  const poles = mix('#0a0808', '#4a3a2a', L)
  const wires = mix('#1c1612', '#3a332c', L)
  const cloud = mix(mix('#2a2630', '#304a62', L), '#5c3c30', W * 0.6)

  // sun along its arc through the daylight hours, east (left) to west (right)
  let sunMarkup = ''
  if (sun.dayFrac >= 0 && a > -3) {
    const f = sun.dayFrac
    const x = 140 + 1320 * f
    const y = 500 - Math.sin(Math.PI * f) * 400
    const disc = mix('#ffb04a', '#fff6dc', clamp01(a / 25))
    sunMarkup =
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="150" fill="url(#sunglow)"/>` +
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="34" fill="${disc}"/>`
  }

  const look: TrainLook = {
    dim: hex => mix(hex, '#070607', N * 0.88),
    window: mix('#9fb3bf', '#f0b04e', clamp01(N * 1.4)),
    lamp: mix('#d8d0b8', '#ffe2a0', N),
    smoke: mix('#6e655d', '#e4e0da', L),
    beamOpacity: clamp01(N * 1.2),
  }

  let delayCss = ''
  const trains = TRAINS.map((draw, k) => {
    const delay = -mod(nowSeconds - k * SLOT_SECONDS, CYCLE_SECONDS)
    const rest = k === 0 ? 700 : 3200
    delayCss += `.tr${k} { animation-delay: ${delay.toFixed(1)}s; }\n`
    return `<g class="tr tr${k}" transform="translate(${rest} 0)">${draw(look)}</g>`
  }).join('')

  const cloudOpacity = (0.15 + 0.5 * L).toFixed(2)
  const cloudPhase = (i: number) => -mod(nowSeconds + i * 90, 360)
  const clouds = [
    CLOUD(300, 120, 1.2),
    CLOUD(900, 80, 0.9),
    CLOUD(1300, 200, 1.4),
    CLOUD(600, 260, 0.8),
  ]
    .map((c, i) => {
      delayCss += `.cl${i} { animation-delay: ${cloudPhase(i).toFixed(1)}s; }\n`
      return `<g class="cl cl${i}">${c}</g>`
    })
    .join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${skyTop}"/>
<stop offset="0.42" stop-color="${skyMid}"/>
<stop offset="0.62" stop-color="${skyLow}"/>
<stop offset="0.74" stop-color="${skyHorizon}"/>
</linearGradient>
<radialGradient id="moonglow" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#f4e7c3" stop-opacity="0.35"/>
<stop offset="1" stop-color="#f4e7c3" stop-opacity="0"/>
</radialGradient>
<radialGradient id="sunglow" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#ffd890" stop-opacity="0.3"/>
<stop offset="1" stop-color="#fff0c8" stop-opacity="0"/>
</radialGradient>
<linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#ffd890" stop-opacity="0.42"/>
<stop offset="1" stop-color="#ffd890" stop-opacity="0"/>
</linearGradient>
<radialGradient id="sigglow" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#6fd17a" stop-opacity="0.55"/>
<stop offset="1" stop-color="#6fd17a" stop-opacity="0"/>
</radialGradient>
<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${ground1}"/>
<stop offset="1" stop-color="${mix(ground1, '#000000', 0.45)}"/>
</linearGradient>
</defs>
<style>${STYLE}${delayCss}</style>
<!-- sky, stars, moon, sun, clouds -->
<rect width="1600" height="900" fill="url(#sky)"/>
<g opacity="${clamp01(1 - L * 1.6).toFixed(2)}">${STAR_MARKUP}</g>
<g opacity="${clamp01(1 - L * 1.3).toFixed(2)}">
<circle cx="1320" cy="150" r="140" fill="url(#moonglow)"/>
<circle cx="1320" cy="150" r="46" fill="#efe3c4"/>
<circle cx="1306" cy="138" r="9" fill="#d9cba6"/>
<circle cx="1336" cy="162" r="6" fill="#ddd0ad"/>
<circle cx="1328" cy="128" r="4" fill="#d6c8a2"/>
<circle cx="1300" cy="168" r="5" fill="#ddd0ad"/>
</g>
${sunMarkup}
<g fill="${cloud}" opacity="${cloudOpacity}">${clouds}</g>
<!-- far mountains, town lights, hills -->
<path fill="${far}" d="M0 470L90 420L170 445L260 395L350 430L430 380L520 425L610 400L700 440L800 385L890 420L980 395L1070 435L1160 390L1250 425L1340 400L1440 440L1530 405L1600 425V900H0Z"/>
<g fill="#e8a346" opacity="${(0.7 * N).toFixed(2)}"><circle cx="1012" cy="452" r="1.8"/><circle cx="1022" cy="455" r="1.4"/><circle cx="1034" cy="450" r="1.6"/><circle cx="1046" cy="456" r="1.3"/><circle cx="1058" cy="452" r="1.7"/><circle cx="1070" cy="457" r="1.2"/></g>
<path fill="${hills}" d="M0 500Q200 455 400 480T800 470T1200 478T1600 465V900H0Z"/>
<!-- embankment, ties and rail -->
<path fill="${bank}" d="M0 532H1600V900H0Z"/>
<rect x="0" y="528" width="1600" height="6" fill="${ballast}"/>
<g fill="${ties}">${TIE_MARKUP}</g>
<rect x="0" y="526" width="1600" height="2" fill="${rail}"/>
<!-- the trains, one at a time -->
<g transform="translate(0 526)">${trains}</g>
<!-- signal mast with a green lamp -->
<rect x="376" y="430" width="5" height="98" fill="${poles}"/>
<rect x="369" y="424" width="19" height="26" rx="3" fill="${poles}"/>
<circle cx="378.5" cy="437" r="22" fill="url(#sigglow)" opacity="${(0.25 + 0.75 * N).toFixed(2)}"/>
<circle cx="378.5" cy="437" r="4" fill="#6fd17a"/>
<!-- telegraph line -->
<g class="wires" stroke="${wires}">${WIRE_MARKUP}</g>
<g fill="${poles}">${POLE_MARKUP}</g>
<!-- near ground -->
<path fill="url(#ground)" d="M0 604C260 596 520 600 800 602S1340 598 1600 603V900H0Z"/>
<path fill="${ground2}" d="M0 662C200 650 420 658 640 654S1080 646 1300 656S1520 660 1600 654V900H0Z"/>
</svg>`
}
