// The tiers use the same one-decimal percentage displayed on the card.
const SlopCard = (() => {
  const tiers = [
    { min: 0, name: 'The Purist', range: '0%', line: 'Even my dust jackets have won awards.' },
    {
      min: 0.1,
      name: 'The Gift Blamer',
      range: '0.1–9.9%',
      line: 'I have receipts. Gift receipts.',
    },
    {
      min: 10,
      name: 'The Slop Tourist',
      range: '10–24.9%',
      line: 'I was only there for the stickers.',
    },
    {
      min: 25,
      name: 'The Franchisee',
      range: '25–49.9%',
      line: 'We have the whole cinematic universe in board books.',
    },
    {
      min: 50,
      name: 'The Slop Sommelier',
      range: '50–74.9%',
      line: 'I’m getting notes of licensing agreement.',
    },
    {
      min: 75,
      name: 'The Sloptimist',
      range: '75–100%',
      line: 'All I heard was ‘one more book.’',
    },
  ]
  function rating(n, denom) {
    if (!denom) return null
    const tenths = n === 0 ? 0 : Math.max(1, Math.round((1000 * n) / denom))
    const pct = tenths / 10,
      index = tiers.reduce((i, t, j) => (pct >= t.min ? j : i), 0)
    return { ...tiers[index], index, number: index + 1, pct: pct + '%' }
  }
  const arrange = (ids) => ids.slice(0, 5)
  function punchline(ids) {
    return ids.length === 0
      ? 'Cleared of all crimes against bedtime.'
      : ids.length === 1
        ? 'One little crime against bedtime.'
        : 'Sentenced to the bottom shelf.'
  }
  const ink = '#282835',
    paper = '#fbfaf6',
    light = '#545666',
    blue = '#2642ca'
  const tones = ['#b8ebc6', '#c2e8ff', '#fff4a6', '#ffdfad', '#ffc9b6', '#d7d6fe']
  const face = 'Nunito,Arial,sans-serif'
  const bounded = (n, min, max) => Math.max(min, Math.min(max, n))
  // Use the very same crop bounds for painting, sliders and pointer movement.
  function framing(shelf, withCovers, placement = {}) {
    const height = withCovers ? 918 : 1008
    if (!shelf) return { height }
    const width = shelf.naturalWidth || shelf.width,
      sourceHeight = shelf.naturalHeight || shelf.height
    const scale = Math.max(1080 / width, height / sourceHeight) * bounded(placement.zoom || 1, 1, 3)
    const sw = 1080 / scale,
      sh = height / scale
    const dx = Math.max(0, width - sw),
      dy = Math.max(0, sourceHeight - sh)
    return {
      height,
      sw,
      sh,
      x: bounded(placement.x ?? 0.5, 0, 1) * dx,
      y: bounded(placement.y ?? 0.5, 0, 1) * dy,
      overflowX: dx * scale,
      overflowY: dy * scale,
    }
  }
  function draw(c, { total, denom, ids, images, shelf, mark, withCovers = false, placement = {} }) {
    const score = rating(ids.length, denom)
    if (!score) throw Error('No reviewed books')
    const arr = arrange(ids),
      rowKey = Math.min(arr.length, 2)
    const { height: h, sw, sh, x: sx, y: sy } = framing(shelf, withCovers, placement)
    const W = 1080,
      H = 1350
    c.save()
    c.imageSmoothingQuality = 'high'
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    const font = (size, weight = 830, track = -0.035, family = face) => {
      c.font = weight + ' ' + size + 'px ' + family
      c.letterSpacing = size * track + 'px'
      c.fontKerning = 'normal'
    }
    function word(
      s,
      x,
      y,
      sz,
      max,
      weight = 830,
      color = ink,
      spacing = -0.035,
      align = 'center',
      family = face,
    ) {
      if (!s) return
      font(sz, weight, spacing, family)
      const width = c.measureText(s).width
      if (width > max) font((sz * max) / width, weight, spacing, family)
      c.fillStyle = color
      c.textAlign = align
      c.textBaseline = 'alphabetic'
      c.fillText(s, x, y, max)
    }
    rect(0, 0, W, H, paper)
    if (shelf) {
      c.drawImage(shelf, sx, sy, sw, sh, 0, 0, W, h)
      const shade = c.createLinearGradient(0, h - 618, 0, h)
      for (const [end, opacity] of [
        [0, 0],
        [0.18, 0.14],
        [0.39, 0.61],
        [0.65, 0.77],
        [1, 0.82],
      ])
        shade.addColorStop(end, 'rgba(12,15,37,' + opacity + ')')
      rect(0, h - 618, W, 618, shade)
      c.save()
      c.shadowColor = 'rgba(4,11,30,.32)'
      c.shadowBlur = 13
      c.shadowOffsetY = 4
      word('My kid’s bookshelf is', 540, h - 346, 63, 958, 760, '#ffffff', -0.019)
      const measure = (size) => {
        font(size, 890, -0.019)
        return [c.measureText(score.pct).width, c.measureText('slop').width]
      }
      const max = 179,
        w = measure(max)
      const size = Math.min(max, (max * 952) / (w[0] + w[1] + max * 0.215))
      const [a, b] = measure(size)
      const start = (W - a - b - size * 0.215) / 2
      const base = h - 224 + size * 0.254
      word(score.pct, start, base, size, 631, 890, '#ffffff', -0.019, 'left')
      word('slop', start + a + size * 0.215, base, size, 489, 890, '#ffffff', -0.019, 'left')
      c.restore()
    } else {
      rect(0, 0, W, h, tones[score.index])
      const center = (h - 100) / 2
      word('My kid’s bookshelf is', 540, center - 232, 71, 910, 780, ink, -0.03)
      font(380, 905, -0.028)
      const sz = Math.min(380, (380 * 911) / c.measureText(score.pct).width)
      word(score.pct, 540, center - 39 + sz * 0.348, sz, 920, 905, ink, -0.028)
      word('slop', 540, center + 282, 189, 840, 855, ink, -0.024)
    }
    if (mark) {
      const r = withCovers ? 87 : 119,
        edge = withCovers ? 41 : 55
      c.fillStyle = paper
      c.beginPath()
      c.ellipse(540, h, r, r * 0.78, 0, 0, Math.PI * 2)
      c.fill()
      c.drawImage(mark, 540 - edge * 1.26, h - edge - 2, edge * 2.52, edge * 2)
    }
    const who = withCovers ? h + 112 : h + 133
    word(score.name, 540, who, withCovers ? 72 : 85, 970, 860, ink, -0.029)
    word(
      score.line ? '“' + score.line + '”' : '',
      540,
      who + (withCovers ? 58 : 65),
      withCovers ? 44 : 47,
      955,
      640,
      light,
      -0.016,
    )
    if (withCovers) {
      const heading = ['No offenders', 'Worst offender', 'Worst offenders'][rowKey]
      const caption = punchline(arr)
      if (!arr.length) {
        word(heading, 540, 1177, 43, 870, 860, blue)
        word(caption, 540, 1227, 39, 920, 680, ink, -0.015)
      } else {
        word(heading, 58, 1164, 42, 369, 860, blue, -0.02, 'left')
        const words = caption.split(' ')
        let split = 1,
          best = Infinity
        for (let i = 1; i < words.length; i++) {
          const delta = Math.abs(words.slice(0, i).join(' ').length - caption.length * 0.53)
          if (delta < best) {
            best = delta
            split = i
          }
        }
        const lines = [words.slice(0, split).join(' '), words.slice(split).join(' ')]
        lines.forEach((s, i) => word(s, 58, 1204 + i * 37, 36, 365, 680, light, -0.02, 'left'))
        const step = Math.min(151, 590 / arr.length)
        arr.forEach((k, j) => {
          const im = images[k]
          if (!im) return
          const ratio = (im.naturalWidth || im.width) / (im.naturalHeight || im.height)
          const bh = Math.min(134, (step - 9) / ratio),
            bw = bh * ratio
          const x = 1020 - (arr.length - j - 0.5) * step - bw / 2
          c.save()
          c.shadowColor = '#15183242'
          c.shadowOffsetY = 4
          c.shadowBlur = 6
          c.drawImage(im, x, 1252 - bh, bw, bh)
          c.restore()
        })
      }
    }
    const sep = withCovers ? 1270 : 1241
    rect(56, sep, 968, 2, '#d6d6db')
    const y = withCovers ? 1323 : 1310
    word('Library Angel', 56, y, withCovers ? 40 : 45, 373, 880, ink, -0.026, 'left')
    const count =
      (total === denom ? ids.length + ' of ' : '') + total + (total === 1 ? ' book' : ' books')
    word(
      count,
      1024,
      y - 1,
      withCovers ? 31 : 34,
      total === denom ? 595 : 310,
      400,
      light,
      -0.028,
      'right',
      'mono,monospace',
    )
    if (total !== denom)
      word(denom + ' reviewed', 525, y - 1, 30, 261, 400, light, -0.028, 'center', 'mono,monospace')
    c.restore()
  }
  return { tiers, rating, arrange, punchline, framing, draw }
})()
