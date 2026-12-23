// Five generic trains for the Night Line scene. Each is drawn facing right with the rail
// at y = 0. Paint fades to silhouette at night: `dim` mixes a paint color toward black.
// None copies a real railroad's livery.

export type Paint = (hex: string) => string

export type TrainLook = {
  dim: Paint
  window: string // window glass: lamp-lit at night, sky-grey by day
  lamp: string
  smoke: string
  beamOpacity: number
}

const wheel = (x: number, y: number, r: number, c: TrainLook) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.dim('#1a1a1a')}" stroke="${c.dim('#55463a')}" stroke-width="1.5"/>`

const hub = (x: number, y: number, c: TrainLook) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c.dim('#8a7a62')}"/>`

const truck = (x: number, c: TrainLook, n = 2, gap = 20, r = 8) =>
  `<rect x="${x - 4}" y="-14" width="${gap * (n - 1) + 8}" height="5" fill="${c.dim('#2a2622')}"/>` +
  Array.from({ length: n }, (_, i) => wheel(x + i * gap, -8, r, c)).join('')

const coupler = (x: number, c: TrainLook) => `<rect x="${x}" y="-22" width="12" height="4" fill="${c.dim('#2a2622')}"/>`

const beam = (x: number, y: number, c: TrainLook) =>
  `<polygon points="${x},${y} ${x + 270},${y - 48} ${x + 270},${y + 48}" fill="url(#beam)" opacity="${c.beamOpacity.toFixed(2)}"/>`

const smoke = (x: number, y: number, c: TrainLook) =>
  `<g>` +
  [0, 1, 2, 3, 4]
    .map(i => {
      const r = 12 + i * 5
      const op = (0.32 - i * 0.06).toFixed(2)
      return `<circle class="p p${i + 1}" cx="${x - i * 34}" cy="${y - i * 18}" r="${r}" fill="${c.smoke}" opacity="${op}"/>`
    })
    .join('') +
  `</g>`

// --- steam passenger: a 4-4-0 with three lit coaches -------------------------------------
const passengerCoach = (x0: number, c: TrainLook) => {
  const paint = c.dim('#2f4a38')
  const roof = c.dim('#1d2a22')
  const trim = c.dim('#b8924a')
  let windows = ''
  for (let i = 0; i < 8; i++) windows += `<rect x="${x0 + 12 + i * 17}" y="-52" width="11" height="15" rx="1.5" fill="${c.window}"/>`
  return (
    `<path d="M${x0} -16V-60Q${x0} -70 ${x0 + 12} -71H${x0 + 138}Q${x0 + 150} -70 ${x0 + 150} -60V-16Z" fill="${paint}"/>` +
    `<rect x="${x0 + 4}" y="-77" width="142" height="7" rx="3.5" fill="${roof}"/>` +
    `<rect x="${x0}" y="-58" width="150" height="2" fill="${trim}"/>` +
    `<rect x="${x0}" y="-33" width="150" height="2" fill="${trim}"/>` +
    windows +
    truck(x0 + 18, c) +
    truck(x0 + 112, c)
  )
}

function steamPassenger(c: TrainLook): string {
  const black = c.dim('#1e1d1c')
  const iron = c.dim('#2b2826')
  const brass = c.dim('#b8924a')
  const red = c.dim('#8e2c22')
  return (
    beam(560, -76, c) +
    passengerCoach(-190, c) + coupler(-40, c) +
    passengerCoach(-30, c) + coupler(120, c) +
    passengerCoach(130, c) + coupler(280, c) +
    // tender
    `<path d="M290 -14V-56H384V-14Z" fill="${black}"/><path d="M296 -56L300 -64H376L380 -56Z" fill="${iron}"/>` +
    `<rect x="290" y="-24" width="94" height="3" fill="${red}"/>` +
    truck(306, c, 2, 24) + truck(344, c, 2, 24) +
    coupler(384, c) +
    // cab, boiler, smokebox, stack, domes, pilot
    `<path d="M392 -24V-82H440V-24Z" fill="${red}"/><path d="M386 -82H446L442 -90H390Z" fill="${black}"/>` +
    `<rect x="400" y="-76" width="16" height="18" rx="2" fill="${c.window}"/><rect x="422" y="-76" width="12" height="18" rx="2" fill="${c.window}"/>` +
    `<path d="M440 -30V-62Q440 -66 446 -66H540V-30Z" fill="${black}"/>` +
    `<rect x="462" y="-66" width="3" height="36" fill="${brass}"/><rect x="505" y="-66" width="3" height="36" fill="${brass}"/>` +
    `<path d="M540 -28V-68Q552 -68 556 -60V-28Z" fill="${iron}"/>` +
    `<path d="M516 -68V-86L510 -98H538L532 -86V-68Z" fill="${black}"/>` +
    `<path d="M478 -66Q478 -80 489 -80Q500 -80 500 -66Z" fill="${brass}"/>` +
    `<path d="M452 -66Q452 -74 460 -74Q468 -74 468 -66Z" fill="${black}"/>` +
    `<rect x="546" y="-82" width="11" height="10" rx="2" fill="${c.lamp}"/>` +
    `<path d="M556 -28L588 -2H544Z" fill="${red}"/>` +
    wheel(456, -14, 14, c) + wheel(487, -14, 14, c) + wheel(520, -8, 8, c) + wheel(546, -8, 8, c) +
    hub(456, -14, c) + hub(487, -14, c) +
    `<rect x="452" y="-17" width="40" height="3" rx="1.5" fill="${c.dim('#7a6a55')}"/>` +
    smoke(524, -106, c)
  )
}

// --- steam freight: a 2-8-0 with boxcars, a tank car, a hopper and a caboose --------------
const boxcar = (x0: number, paint: string, c: TrainLook) => {
  const p = c.dim(paint)
  const line = c.dim('#2a2420')
  let ribs = ''
  for (let i = 1; i < 10; i++) ribs += `<rect x="${x0 + i * 14}" y="-76" width="1.5" height="58" fill="${line}" opacity="0.45"/>`
  return (
    `<rect x="${x0}" y="-78" width="140" height="62" fill="${p}"/>` +
    `<rect x="${x0 - 2}" y="-82" width="144" height="5" fill="${c.dim('#3a3430')}"/>` +
    ribs +
    `<rect x="${x0 + 52}" y="-72" width="36" height="52" fill="${c.dim('#2b2622')}" opacity="0.55"/>` +
    `<rect x="${x0 + 4}" y="-74" width="2" height="54" fill="${c.dim('#d8d2c4')}"/>` +
    truck(x0 + 14, c) + truck(x0 + 106, c)
  )
}

const tankcar = (x0: number, c: TrainLook) =>
  `<rect x="${x0}" y="-62" width="140" height="40" rx="20" fill="${c.dim('#2a2c2e')}"/>` +
  `<rect x="${x0 + 58}" y="-72" width="24" height="12" rx="3" fill="${c.dim('#2a2c2e')}"/>` +
  `<rect x="${x0 + 8}" y="-44" width="124" height="3" fill="${c.dim('#d6d0c2')}"/>` +
  `<rect x="${x0 - 2}" y="-24" width="144" height="6" fill="${c.dim('#1d1d1d')}"/>` +
  truck(x0 + 14, c) + truck(x0 + 106, c)

const hopper = (x0: number, paint: string, c: TrainLook) => {
  const p = c.dim(paint)
  return (
    `<path d="M${x0} -78H${x0 + 130}V-40L${x0 + 108} -20H${x0 + 22}L${x0} -40Z" fill="${p}"/>` +
    `<rect x="${x0 - 2}" y="-82" width="134" height="5" fill="${c.dim('#3a3430')}"/>` +
    `<path d="M${x0 + 40} -20L${x0 + 52} -40H${x0 + 78}L${x0 + 90} -20Z" fill="${c.dim('#2b2622')}" opacity="0.5"/>` +
    `<rect x="${x0 + 30}" y="-74" width="2" height="34" fill="${c.dim('#2b2622')}" opacity="0.6"/>` +
    `<rect x="${x0 + 98}" y="-74" width="2" height="34" fill="${c.dim('#2b2622')}" opacity="0.6"/>` +
    truck(x0 + 12, c) + truck(x0 + 98, c)
  )
}

const caboose = (x0: number, c: TrainLook) => {
  const red = c.dim('#a3342a')
  const roof = c.dim('#2b2320')
  const marker = c.beamOpacity > 0.15 ? '#ff4a3a' : c.dim('#a3342a')
  return (
    `<rect x="${x0}" y="-70" width="110" height="52" fill="${red}"/>` +
    `<rect x="${x0 - 4}" y="-74" width="118" height="5" fill="${roof}"/>` +
    `<rect x="${x0 + 34}" y="-96" width="42" height="24" fill="${red}"/>` +
    `<rect x="${x0 + 30}" y="-100" width="50" height="5" fill="${roof}"/>` +
    `<rect x="${x0 + 40}" y="-91" width="12" height="12" fill="${c.window}"/><rect x="${x0 + 58}" y="-91" width="12" height="12" fill="${c.window}"/>` +
    `<rect x="${x0 + 12}" y="-60" width="14" height="16" fill="${c.window}"/><rect x="${x0 + 84}" y="-60" width="14" height="16" fill="${c.window}"/>` +
    `<rect x="${x0 - 10}" y="-30" width="10" height="3" fill="${roof}"/>` +
    `<rect x="${x0 - 8}" y="-66" width="2" height="36" fill="${c.dim('#d8d2c4')}"/>` +
    `<circle cx="${x0 - 4}" cy="-74" r="3.5" fill="${marker}"/>` +
    truck(x0 + 12, c) + truck(x0 + 80, c)
  )
}

function steamFreight(c: TrainLook): string {
  const black = c.dim('#1c1b1a')
  const iron = c.dim('#2b2826')
  return (
    beam(624, -80, c) +
    caboose(-640, c) + coupler(-652, c) +
    hopper(-500, '#3d4a5c', c) + coupler(-512, c) +
    tankcar(-350, c) + coupler(-362, c) +
    boxcar(-200, '#7a3324', c) + coupler(-212, c) +
    boxcar(-50, '#b08a2e', c) + coupler(-62, c) +
    boxcar(100, '#5d5f3a', c) + coupler(88, c) + coupler(240, c) +
    // a tall coal tender
    `<path d="M252 -14V-70H372V-14Z" fill="${black}"/><path d="M256 -70L262 -80H362L368 -70Z" fill="${c.dim('#121110')}"/>` +
    truck(268, c, 2, 22) + truck(330, c, 2, 22) + coupler(372, c) +
    // cab
    `<path d="M384 -22V-92H440V-22Z" fill="${black}"/><path d="M378 -92H446L442 -100H382Z" fill="${iron}"/>` +
    `<rect x="394" y="-84" width="18" height="20" rx="2" fill="${c.window}"/><rect x="418" y="-84" width="14" height="20" rx="2" fill="${c.window}"/>` +
    // boiler and smokebox
    `<path d="M440 -34V-70Q440 -76 448 -76H592V-34Z" fill="${black}"/>` +
    `<path d="M592 -32V-78Q606 -78 610 -68V-32Z" fill="${iron}"/>` +
    `<path d="M572 -78V-96L566 -106H594L588 -96V-78Z" fill="${black}"/>` +
    `<path d="M520 -76Q520 -90 532 -90Q544 -90 544 -76Z" fill="${iron}"/>` +
    `<path d="M480 -76Q480 -88 491 -88Q502 -88 502 -76Z" fill="${iron}"/>` +
    `<rect x="446" y="-48" width="140" height="4" fill="${c.dim('#3a3632')}"/>` +
    `<rect x="600" y="-92" width="12" height="11" rx="2" fill="${c.lamp}"/>` +
    `<path d="M610 -30L640 -2H596Z" fill="${iron}"/>` +
    wheel(462, -13, 13, c) + wheel(492, -13, 13, c) + wheel(522, -13, 13, c) + wheel(552, -13, 13, c) + wheel(588, -8, 8, c) +
    hub(462, -13, c) + hub(492, -13, c) + hub(522, -13, c) + hub(552, -13, c) +
    `<rect x="458" y="-16" width="98" height="3" rx="1.5" fill="${c.dim('#7a6a55')}"/>` +
    smoke(580, -114, c)
  )
}

// --- diesel streamliner: a rounded-nose cab unit and fluted cars -------------------------
const streamCar = (x0: number, c: TrainLook, isTail = false) => {
  const body = c.dim('#2f5a46')
  const band = c.dim('#e2cf96')
  const roof = c.dim('#23463a')
  let flutes = ''
  for (let i = 0; i < 4; i++) flutes += `<rect x="${x0 + 4}" y="${-30 + i * 3}" width="${isTail ? 146 : 152}" height="1" fill="${c.dim('#1d3a2e')}"/>`
  const shape = isTail
    ? `M${x0 + 160} -18V-68Q${x0 + 160} -76 ${x0 + 150} -76H${x0 + 40}Q${x0} -76 ${x0} -40V-18Z`
    : `M${x0} -18V-68Q${x0} -76 ${x0 + 8} -76H${x0 + 152}Q${x0 + 160} -76 ${x0 + 160} -68V-18Z`
  const start = isTail ? x0 + 28 : x0 + 14
  return (
    `<path d="${shape}" fill="${body}"/>` +
    `<rect x="${x0 + (isTail ? 22 : 0)}" y="-76" width="${isTail ? 138 : 160}" height="5" fill="${roof}"/>` +
    `<rect x="${start - 6}" y="-60" width="${(isTail ? 132 : 144) - 4}" height="18" fill="${band}"/>` +
    `<rect x="${start}" y="-57" width="${isTail ? 118 : 132}" height="12" rx="2" fill="${c.window}"/>` +
    flutes +
    truck(x0 + 18, c, 2, 18, 7) + truck(x0 + 124, c, 2, 18, 7)
  )
}

function dieselStreamliner(c: TrainLook): string {
  const body = c.dim('#2f5a46')
  const band = c.dim('#e2cf96')
  const roof = c.dim('#23463a')
  return (
    beam(604, -54, c) +
    streamCar(-330, c, true) + coupler(-170, c) +
    streamCar(-160, c) + coupler(0, c) +
    streamCar(10, c) + coupler(170, c) +
    streamCar(180, c) + coupler(340, c) +
    // cab unit: long body, rounded nose
    `<path d="M352 -18V-72Q352 -80 360 -80H540Q574 -80 592 -56Q604 -40 606 -18Z" fill="${body}"/>` +
    `<rect x="352" y="-80" width="190" height="5" fill="${roof}"/>` +
    `<path d="M352 -46H580Q596 -46 602 -30H352Z" fill="${band}"/>` +
    // nose chevron wings (generic)
    `<path d="M560 -46L590 -60L596 -52L572 -46Z" fill="${band}"/>` +
    `<path d="M548 -74H566Q578 -74 586 -62H552Z" fill="${c.window}"/>` +
    `<circle cx="398" cy="-60" r="6" fill="${c.window}"/><circle cx="432" cy="-60" r="6" fill="${c.window}"/><circle cx="466" cy="-60" r="6" fill="${c.window}"/>` +
    `<rect x="372" y="-70" width="150" height="2" fill="${c.dim('#1d3a2e')}"/>` +
    `<circle cx="598" cy="-48" r="4.5" fill="${c.lamp}"/>` +
    `<rect x="350" y="-20" width="258" height="4" fill="${c.dim('#1b1b1b')}"/>` +
    truck(374, c, 3, 18, 7) + truck(522, c, 3, 18, 7)
  )
}

// --- diesel freight: a hood unit with hoppers and a tank car ------------------------------
function dieselFreight(c: TrainLook): string {
  const navy = c.dim('#2c3e5c')
  const yellow = c.dim('#d6b340')
  const dark = c.dim('#1b1d22')
  let rail = ''
  for (let i = 0; i < 10; i++) rail += `<rect x="${410 + i * 20}" y="-44" width="1.5" height="14" fill="${yellow}"/>`
  return (
    beam(612, -60, c) +
    hopper(-560, '#6e6f6b', c) + coupler(-572, c) +
    hopper(-420, '#5a3a2a', c) + coupler(-432, c) +
    tankcar(-280, c) + coupler(-292, c) +
    hopper(-130, '#6e6f6b', c) + coupler(-142, c) +
    hopper(10, '#5a3a2a', c) + coupler(-2, c) +
    hopper(150, '#6e6f6b', c) + coupler(140, c) + coupler(282, c) +
    // second unit, running long hood forward
    `<rect x="300" y="-30" width="102" height="10" fill="${dark}"/>` +
    `<rect x="306" y="-70" width="90" height="40" rx="3" fill="${navy}"/>` +
    `<rect x="306" y="-46" width="90" height="4" fill="${yellow}"/>` +
    truck(316, c, 3, 14, 7) + truck(362, c, 3, 14, 7) + coupler(402, c) +
    // lead unit: long hood, cab, short hood
    `<rect x="412" y="-30" width="196" height="10" fill="${dark}"/>` +
    `<rect x="418" y="-70" width="118" height="40" rx="3" fill="${navy}"/>` +
    `<rect x="426" y="-64" width="100" height="3" fill="${c.dim('#22324a')}"/>` +
    `<rect x="536" y="-86" width="44" height="56" rx="2" fill="${navy}"/>` +
    `<rect x="532" y="-90" width="52" height="5" rx="2" fill="${dark}"/>` +
    `<rect x="544" y="-80" width="14" height="14" rx="1.5" fill="${c.window}"/><rect x="562" y="-80" width="12" height="14" rx="1.5" fill="${c.window}"/>` +
    `<rect x="580" y="-62" width="24" height="32" rx="3" fill="${navy}"/>` +
    `<rect x="418" y="-46" width="186" height="4" fill="${yellow}"/>` +
    `<rect x="408" y="-44" width="200" height="1.5" fill="${yellow}"/>` + rail +
    `<circle cx="600" cy="-56" r="3" fill="${c.lamp}"/><circle cx="600" cy="-48" r="3" fill="${c.lamp}"/>` +
    `<rect x="470" y="-20" width="60" height="9" rx="3" fill="${dark}"/>` +
    truck(430, c, 3, 16, 7.5) + truck(552, c, 3, 16, 7.5)
  )
}

// --- a track crew's handcar --------------------------------------------------------------
function handcar(c: TrainLook): string {
  const wood = c.dim('#6b4a2e')
  const iron = c.dim('#2b2826')
  const shirt1 = c.dim('#7a2e28')
  const shirt2 = c.dim('#3b5a7a')
  const skin = c.dim('#c99a72')
  return (
    `<rect x="500" y="-22" width="80" height="6" fill="${wood}"/>` +
    `<rect x="538" y="-50" width="4" height="30" fill="${iron}"/>` +
    `<g class="lever"><rect x="510" y="-52" width="60" height="4" rx="2" fill="${iron}"/></g>` +
    // two workers at the handles
    `<rect x="508" y="-48" width="10" height="26" rx="3" fill="${shirt1}"/><circle cx="513" cy="-54" r="5" fill="${skin}"/>` +
    `<rect x="506" y="-60" width="14" height="3" rx="1.5" fill="${c.dim('#3a2e22')}"/>` +
    `<rect x="562" y="-48" width="10" height="26" rx="3" fill="${shirt2}"/><circle cx="567" cy="-54" r="5" fill="${skin}"/>` +
    `<rect x="560" y="-60" width="14" height="3" rx="1.5" fill="${c.dim('#3a2e22')}"/>` +
    wheel(512, -8, 8, c) + wheel(568, -8, 8, c) +
    // a lantern at night
    `<rect x="582" y="-30" width="6" height="8" rx="1" fill="${c.lamp}" opacity="${Math.max(0.15, c.beamOpacity).toFixed(2)}"/>`
  )
}

export const TRAINS: ReadonlyArray<(c: TrainLook) => string> = [
  steamPassenger,
  steamFreight,
  dieselStreamliner,
  dieselFreight,
  handcar,
]
