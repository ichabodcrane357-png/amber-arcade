import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Amber phosphor on near-black, with the arcade star colors as the accents.
const AMBER = '#ffb03a'
const { theme, problems } = makeColors({
  label: 'Amber Arcade',
  only: 'dark',
  roles: { accent: '#00e5ff', danger: '#ff3333', success: '#33ff66', warning: '#ffff00', pro: '#ff66ff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#070502',
        'surface-1': '#0e0904',
        'surface-2': '#150e06',
        'surface-3': '#1a1208',
        'text-primary': AMBER,
        'text-secondary': '#e0902a',
        'text-muted': '#b87a2c',
      },
    },
  },
})

// The starfield: three layers of square pixel stars drifting down at different
// speeds, as in an old arcade cabinet. Each layer is drawn twice, one screen
// apart, so the drift loops without a seam. Without animation it is a still field.
const W = 1280
const H = 1024
const STAR_COLORS = ['#ffffff', '#00ffff', '#ffff00', '#3333ff', '#ff3333', '#ff66ff']

function makeScene(): string {
  let seed = 1981
  const random = (): number => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  const layers = [
    { count: 60, size: 1, seconds: 260 },
    { count: 45, size: 2, seconds: 170 },
    { count: 26, size: 3, seconds: 110 },
  ]
  let body = ''

  layers.forEach((layer, index) => {
    let stars = ''

    for (let i = 0; i < layer.count; i++) {
      const x = Math.floor(random() * W)
      const y = Math.floor(random() * H)
      const color = STAR_COLORS[Math.floor(random() * STAR_COLORS.length)]
      const twinkle = random() < 0.3 ? ` class="t${Math.floor(random() * 3)}"` : ''

      for (const offset of [0, -H]) {
        stars += `<rect x="${x}" y="${y + offset}" width="${layer.size}" height="${layer.size}" fill="${color}"${twinkle}></rect>`
      }
    }
    body += `<g class="l${index}">${stars}</g>`
  })

  const style =
    layers
      .map((layer, index) => `.l${index}{animation:drift ${layer.seconds}s linear infinite}`)
      .join('') +
    '.t0{animation:twinkle 5s ease-in-out infinite}' +
    '.t1{animation:twinkle 7s ease-in-out infinite 2s}' +
    '.t2{animation:twinkle 9s ease-in-out infinite 4s}' +
    `@keyframes drift{from{transform:translateY(0px)}to{transform:translateY(${H}px)}}` +
    '@keyframes twinkle{0%{opacity:1}50%{opacity:0.35}100%{opacity:1}}'

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `<style>${style}</style>` +
    '<defs><radialGradient id="glow" cx="50%" cy="50%" r="75%">' +
    '<stop offset="0%" stop-color="#ff9a1a" stop-opacity="0.07"></stop>' +
    '<stop offset="100%" stop-color="#ff9a1a" stop-opacity="0"></stop>' +
    '</radialGradient></defs>' +
    `<rect width="${W}" height="${H}" fill="#030201"></rect>` +
    `<rect width="${W}" height="${H}" fill="url(#glow)"></rect>` +
    body +
    '</svg>'
  )
}

const SCENE = makeScene()

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'starfield', glass: { blur: 0, tint: '#070502', opacity: 0.62 } },
}

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    Text: { fontFamily: ['mono'], fontSize: 14, lineHeight: 22, letterSpacing: 0.3 },
    Heading: { fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 1 },
    UserMessage: {
      color: AMBER,
      backgroundColor: '#150e06',
      borderColor: AMBER,
      borderWidth: 1,
      radius: 0,
      paddingX: 14,
      paddingY: 10,
    },
    ToolUse: {
      fontFamily: ['mono'],
      color: '#7fefff',
      backgroundColor: '#0a0a1c',
      borderColor: '#3333ff',
      borderWidth: 1,
      radius: 0,
      paddingX: 8,
    },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    try {
      const set = await $.theme.set(LOOK)

      if (!set.isDrawn) {
        $.ui.status(set.reason)
      }
    } catch (error) {
      // A build that does not take style: keep the colors and the stars.
      $.ui.log(String(error))
      await $.theme.set(BASE)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A slow drifting field of small colored arcade stars" />
  })
}
