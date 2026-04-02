// ── Conversions ────────────────────────────────────────────────────

export function hslToRgb(h, s, l) {
  h = h / 360
  let r, g, b
  if (s === 0) {
    r = g = b = l
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }
    r = hue2rgb(p, q, h + 1 / 3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1 / 3)
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)]
}

export function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h, s
  const l = (max + min) / 2
  if (max === min) {
    h = s = 0
  } else {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break
      case g: h = (b - r) / d + 2; break
      case b: h = (r - g) / d + 4; break
    }
    h /= 6
  }
  return [h * 360, s, l]
}

export function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')
}

export function hexToRgb(hex) {
  const clean = hex.replace('#', '')
  if (!/^[a-f0-9]{6}$/i.test(clean)) return null
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ]
}

export function rgbToCmyk(r, g, b) {
  r /= 255; g /= 255; b /= 255
  const k = 1 - Math.max(r, g, b)
  if (k >= 1) return [0, 0, 0, 100]
  return [
    Math.round(((1 - r - k) / (1 - k)) * 100),
    Math.round(((1 - g - k) / (1 - k)) * 100),
    Math.round(((1 - b - k) / (1 - k)) * 100),
    Math.round(k * 100),
  ]
}

export function cmykToRgb(c, m, y, k) {
  c /= 100; m /= 100; y /= 100; k /= 100
  return [
    Math.round(255 * (1 - c) * (1 - k)),
    Math.round(255 * (1 - m) * (1 - k)),
    Math.round(255 * (1 - y) * (1 - k)),
  ]
}

// ── Harmony generation ─────────────────────────────────────────────

export function getHarmonies(h, s, l, mode) {
  const clampL = v => Math.min(Math.max(v, 0.06), 0.94)
  const clampS = v => Math.min(Math.max(v, 0), 1)

  const make = (dh, ds, dl, role) => {
    const nh = ((dh % 360) + 360) % 360
    const [r, g, b] = hslToRgb(nh, clampS(ds), clampL(dl))
    const [cm, m2, y2, k2] = rgbToCmyk(r, g, b)
    return {
      hex: rgbToHex(r, g, b),
      rgb: [r, g, b],
      cmyk: [cm, m2, y2, k2],
      hsl: [Math.round(nh), Math.round(clampS(ds) * 100), Math.round(clampL(dl) * 100)],
      role,
    }
  }

  const sets = {
    complementary: [
      make(h,       s,        l,           'Base'),
      make(h + 180, s,        l,           'Complement'),
      make(h,       s * 0.55, l + 0.22,    'Light Base'),
      make(h + 180, s * 0.55, l + 0.22,    'Light Complement'),
    ],
    analogous: [
      make(h,       s,        l,      'Base'),
      make(h + 30,  s,        l,      'Analogous +30°'),
      make(h - 30,  s,        l,      'Analogous −30°'),
      make(h + 60,  s * 0.75, l,      'Analogous +60°'),
    ],
    triadic: [
      make(h,       s,        l,           'Base'),
      make(h + 120, s,        l,           'Triadic 1'),
      make(h + 240, s,        l,           'Triadic 2'),
      make(h + 60,  s * 0.65, l + 0.12,   'Accent'),
    ],
    split: [
      make(h,       s,        l,           'Base'),
      make(h + 150, s,        l,           'Split 1'),
      make(h + 210, s,        l,           'Split 2'),
      make(h,       s * 0.4,  l + 0.28,   'Neutral'),
    ],
    tetradic: [
      make(h,       s, l, 'Base'),
      make(h + 90,  s, l, 'Tetradic 1'),
      make(h + 180, s, l, 'Tetradic 2'),
      make(h + 270, s, l, 'Tetradic 3'),
    ],
    tints: [
      make(h, s,        l,           'Base'),
      make(h, s * 0.85, l + 0.12,    'Tint 1'),
      make(h, s * 0.65, l + 0.25,    'Tint 2'),
      make(h, s * 0.35, l + 0.40,    'Pastel'),
    ],
    shades: [
      make(h, s,        l,           'Base'),
      make(h, s * 1.05, l - 0.10,    'Shade 1'),
      make(h, s * 1.08, l - 0.22,    'Shade 2'),
      make(h, s * 0.90, l - 0.35,    'Deep'),
    ],
  }

  return sets[mode] ?? sets.complementary
}
