import { writeFileSync } from 'node:fs'

// Fixed seed keeps the sky stable across builds and responsive layouts.
let seed = 18317
function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
for (const [name, count, width, height, bright] of [
  ['far', 215, 990, 770, false],
  ['near', 78, 1140, 830, true],
]) {
  const stars = []
  for (let i = 0; i < count; i++) {
    const x = Math.round(random() * width)
    const y = Math.round(random() * height)
    const r = (
      bright ? 0.62 + random() * 0.49 : 0.32 + random() * 0.42
    ).toFixed(2)
    const alpha = (
      bright ? 0.37 + random() * 0.36 : 0.22 + random() * 0.36
    ).toFixed(2)
    const color = ['#cfe5fa', '#ccede3', '#a0c5ed', '#fff6db'][
      Math.floor(random() * 4)
    ]
    stars.push(
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${alpha}"/>`,
    )
  }
  writeFileSync(
    'public/stars-' + name + '.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${stars.join('')}</svg>`,
  )
}
