import { writeFileSync } from 'node:fs'
// Local silhouette layers for the atmospheric perspective behind the island.
let seed = 3278
function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const layers = [
  [
    320, 330, 370, 310, 386, 271, 360, 310, 244, 296, 204, 263, 336, 308, 367,
    330, 220,
  ],
  [
    392, 296, 342, 441, 390, 453, 346, 421, 369, 331, 298, 371, 452, 418, 433,
    358, 303,
  ],
  [
    443, 370, 444, 493, 456, 501, 418, 510, 508, 570, 511, 525, 565, 509, 478,
    445, 404,
  ],
  [
    601, 531, 488, 530, 511, 558, 638, 690, 733, 767, 790, 747, 704, 672, 606,
    512, 451,
  ],
]
function ridge(y, scale) {
  if (scale < 1) return y
  return ridge(
    y.flatMap((a, i) =>
      i === y.length - 1
        ? [a]
        : [a, (a + y[i + 1]) / 2 + (random() - 0.5) * scale],
    ),
    scale * 0.56,
  )
}
for (const [i, heights] of layers.entries()) {
  const ys = ridge(heights, 58),
    h = 1600 / (ys.length - 1)
  let d = 'M0 900'
  for (let j = 0; j < ys.length; j++)
    d += 'L' + (j * h).toFixed(1) + ' ' + ys[j].toFixed(1)
  d += 'V900Z'
  const colors = ['#324758', '#203547', '#102335', '#07111d']
  let trees = ''
  if (i >= 2) {
    for (let x = 0; x < 1600; x += 2 + random() * (i === 3 ? 5 : 1)) {
      const y = ys[Math.round(x / h)] + 5,
        height =
          (i === 3 ? 72 : 25) *
          (0.24 + 0.76 * random()) *
          (0.85 + 0.23 * Math.cos(x / 43))
      trees +=
        '<use href="#pine" transform="translate(' +
        x.toFixed(1) +
        ' ' +
        y.toFixed(1) +
        ') scale(' +
        (height / 100).toFixed(2) +
        ')"/>'
    }
  }
  let branches = 'M-2 0L0 -100L2 0Z'
  for (let j = 0; j < 30; j++) {
    let y = -90 + j * 2.8,
      w = (j + 6) * (0.25 + random() * 0.33)
    for (let s of [-1, 1])
      branches +=
        'M0 ' +
        Math.round(y) +
        'l' +
        Math.round(w * s) +
        ' ' +
        Math.round(w * 0.68 + 4) +
        ' L0 ' +
        Math.round(y + w * 0.6 + 5) +
        'Z'
  }
  writeFileSync(
    'public/ridge' + i + '.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="none" fill="' +
      colors[i] +
      '"><defs><path id="pine" d="' +
      branches +
      '"/></defs><path d="' +
      d +
      '"/>' +
      trees +
      '</svg>',
  )
}
