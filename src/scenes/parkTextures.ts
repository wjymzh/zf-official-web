import * as T from 'three'

export function randomSource(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

export function paint(width: number, height: number, render: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  render(canvas.getContext('2d')!)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

// One facade atlas per block, with continuous reflections, partitions and individual rooms.
export function curtainWall(bays: number, floors: number, seed: number) {
  const random = randomSource(seed)
  const w = bays * 48,
    h = floors * 86
  return paint(w, h, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#577ea4')
    sky.addColorStop(0.4, '#1e466b')
    sky.addColorStop(1, '#081528')
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 15; i++) {
      const x = random() * w
      c.fillStyle = 'rgba(0,12,34,.27)'
      c.fillRect(x, h * (0.1 + random() * 0.84), w * random() * 0.25, h)
    }
    const lit = ['#ffde9e', '#c4e8ff', '#a2d5ff', '#fff1cd', '#69aaff']
    for (let j = 0; j < floors; j++) {
      let lamp = ''
      for (let i = 0; i < bays; i++) {
        const x = i * 48,
          y = j * 86
        if (random() < 0.34 || !i)
          lamp =
            random() > (j === floors - 1 ? 0.15 : 0.62) ? lit[Math.floor(random() * lit.length)] : ''
        c.fillStyle = 'rgba(0,11,29,' + random() * 0.36 + ')'
        c.fillRect(x, y, 48, 86)
        if (lamp) {
          const tint = c.createLinearGradient(x, y, x, y + 72)
          tint.addColorStop(0, lamp)
          tint.addColorStop(0.43, lamp + '88')
          tint.addColorStop(1, '#162944')
          c.fillStyle = tint
          c.fillRect(x + 1, y + 6, 46, 65)
          c.fillStyle = '#fff9dd'
          c.fillRect(x + 4, y + 14, 37, 3)
          if (random() > 0.55) {
            c.fillStyle = '#21283799'
            c.fillRect(x + random() * 20, y + 28, 8 + random() * 18, 41)
          }
          c.fillStyle = '#182739'
          c.fillRect(x + 3, y + 54, 40, 10)
          c.fillRect(x + 12, y + 45, 16, 10)
          if (random() > 0.6) {
            c.fillStyle = '#39495a99'
            c.fillRect(x, y + 4, 48, random() * 48)
          }
        }
        c.fillStyle = '#06182a'
        c.fillRect(x, y, 3, 86)
        c.fillRect(x, y + 68, 48, 18)
        c.fillStyle = '#8ea5bc80'
        c.fillRect(x + 3, y, 1, 86)
        c.fillRect(x, y + 67, 48, 1)
        c.fillRect(x, y + 22, 48, 1)
      }
    }
    const reflection = c.createLinearGradient(0, 0, w, h * 0.36)
    reflection.addColorStop(0, '#244e9000')
    reflection.addColorStop(0.45, '#3898df42')
    reflection.addColorStop(0.51, '#91ddff50')
    reflection.addColorStop(0.52, '#5499fc10')
    reflection.addColorStop(1, '#1661b900')
    c.fillStyle = reflection
    c.fillRect(0, 0, w, h)
  })
}

export function haloTexture() {
  return paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [radius, a] of [
      [0, 1],
      [0.06, 0.9],
      [0.15, 0.37],
      [0.4, 0.1],
      [1, 0],
    ])
      g.addColorStop(radius, 'rgba(255,255,255,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}

// Fine foliage cutouts are crossed in pairs to keep the canopies legible at street scale.
export function leafTexture() {
  const random = randomSource(123)
  return paint(256, 256, (c) => {
    for (let i = 0; i < 175; i++) {
      const a = random() * Math.PI * 2,
        r = Math.sqrt(random()) * 98
      const x = 128 + r * Math.cos(a),
        y = 130 + r * Math.sin(a)
      const l = (1 - y / 295) * 0.7 + 0.2 * random()
      for (let j = 0; j < 62; j++) {
        const b = random() * Math.PI * 2,
          s = random() * 27
        c.fillStyle = 'hsl(' + (146 + random() * 36) + ',38%,' + (8 + l * random() * 49) + '%)'
        c.fillRect(x + s * Math.cos(b), y + s * Math.sin(b), 2 + random() * 7, 2 + random() * 7)
      }
    }
  })
}

export function sitePlan() {
  const random = randomSource(201)
  return paint(2048, 2048, (c) => {
    c.scale(12.8, 12.8)
    c.translate(80, 80)
    c.fillStyle = '#203046'
    c.fillRect(-80, -80, 160, 160)
    function rect(x: number, z: number, w: number, d: number, r: number, color: string) {
      c.beginPath()
      c.roundRect(x - w / 2, z - d / 2, w, d, r)
      c.fillStyle = color
      c.fill()
    }
    for (const [x, z, w, d] of [
      [0, -13, 36, 27],
      [0, 17.5, 36, 26],
      [-36, 2, 28, 57],
      [36, 2, 28, 57],
    ]) {
      rect(x, z, w, d, 2, '#8b9caf')
      rect(x, z, w - 0.48, d - 0.48, 2, '#43556b')
      rect(x, z, w - 2.8, d - 2.8, 2, '#103f40')
      rect(x, z, w - 5, d - 5, 1, '#465971')
    }
    // Large-format paving slabs, roadside curbs, lanes and crossing marks.
    for (let n = -80; n < 80; n += 1.5) {
      rect(n, 0, 0.04, 160, 0, '#05132770')
      rect(0, n, 160, 0.04, 0, '#05132770')
    }
    function road(x: number, z: number, width: number, angle: number, length = 160) {
      c.save()
      c.translate(x, z)
      c.rotate(angle)
      rect(0, 0, length, width, 0, '#152234')
      for (const sign of [-1, 1]) {
        rect(0, sign * (width / 2 - 0.24), length, 0.08, 0, '#92adc2')
        rect(0, sign * 0.11, length, 0.055, 0, '#cfaa69')
        if (width >= 8)
          for (let i = -80; i < 80; i += 4) rect(i, (sign * width) / 4, 2, 0.08, 0, '#adc3ca')
      }
      c.restore()
    }
    for (const z of [-32, 36]) road(0, z, 9, 0)
    for (const x of [-55, -20, 20, 55]) road(x, 0, Math.abs(x) === 55 ? 9 : 4, Math.PI / 2)
    road(0, 2, 4, 0, 40)
    for (const x of [-20, 20]) {
      for (const z of [29, -25]) {
        for (let i = -4; i <= 4; i++) rect(x + i * 0.37, z, 0.19, 1.45, 0, '#c8d6de')
      }
    }
    for (const x of [-36, 36]) {
      rect(x, 22, 23, 10, 1, '#1f3443')
      for (let i = -6; i <= 6; i++) rect(x + i * 1.68, 23, 0.09, 5, 0, '#aac7d4')
    }
    for (const [x, z, w, d] of [
      [-1, -14, 31, 17],
      [36, -5, 22, 29],
      [-35, 0, 22, 22],
    ]) {
      c.shadowBlur = 38
      c.shadowColor = '#000a'
      rect(x, z, w, d, 0.3, '#101e35')
      c.shadowBlur = 0
    }
    rect(0, 17, 31, 22, 3, '#104345')
    c.beginPath()
    c.ellipse(0, 16.8, 12.5, 9.5, 0, 0, Math.PI * 2)
    c.lineWidth = 1.55
    c.strokeStyle = '#8096a2'
    c.stroke()
    c.globalCompositeOperation = 'lighter'
    function pool(x: number, z: number, r: number, tint: string) {
      const gradient = c.createRadialGradient(x, z, 0, x, z, r)
      gradient.addColorStop(0, tint + 'be')
      gradient.addColorStop(0.56, tint + '33')
      gradient.addColorStop(1, tint + '00')
      c.fillStyle = gradient
      c.fillRect(x - r, z - r, r * 2, r * 2)
    }
    for (let i = 0; i < 34; i += 5) {
      const z = -26 + i * 1.65
      if (Math.abs(z - 2) > 4) for (const x of [-22, -17, 17, 22, -49, 49]) pool(x, z, 5.1, '#966231')
    }
    for (const [x, z] of [
      [-2, -4],
      [-33, 12],
      [29, 10],
      [36, 10],
      [43, 10],
    ])
      pool(x, z, 7, '#ffc990')
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      pool(13.7 * Math.cos(a), 16.8 + 10.65 * Math.sin(a), 3, '#ecae5a')
    }
    pool(0, 16.8, 15, '#007ff0')
    c.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 100000; i++) {
      c.fillStyle = random() > 0.5 ? '#cfedff1a' : '#00071d30'
      c.fillRect(random() * 160 - 80, random() * 160 - 80, 0.07, 0.07)
    }
  })
}
