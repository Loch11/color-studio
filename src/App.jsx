import { useState, useEffect, useCallback } from 'react'
import ColorWheel from './ColorWheel'
import SwatchCard from './SwatchCard'
import {
  hslToRgb, rgbToHsl, rgbToHex, hexToRgb,
  rgbToCmyk, cmykToRgb, getHarmonies,
} from './colorUtils'

const MODES = [
  { key: 'complementary', label: 'Complementary' },
  { key: 'analogous',     label: 'Analogous' },
  { key: 'triadic',       label: 'Triadic' },
  { key: 'split',         label: 'Split-Comp' },
  { key: 'tetradic',      label: 'Tetradic' },
  { key: 'tints',         label: 'Tints' },
  { key: 'shades',        label: 'Shades' },
]

const INIT = { hue: 14, saturation: 0.62, lightness: 0.50 }

// ── Shared style primitives ───────────────────────────────────────
const label = {
  fontSize: 9,
  letterSpacing: '0.2em',
  textTransform: 'uppercase',
  color: '#6a6a68',
  fontFamily: 'var(--font-body)',
  fontWeight: 500,
}

const textInput = {
  width: '100%',
  background: 'transparent',
  border: '1.5px solid #e0e0de',
  color: '#0d0d0d',
  fontFamily: 'var(--font-body)',
  fontSize: 13,
  padding: '7px 10px',
  outline: 'none',
  transition: 'border-color 0.15s',
}

const divider = {
  borderTop: '1.5px solid #0d0d0d',
  margin: '0',
}

export default function App() {
  const [hsl, setHsl]           = useState(INIT)
  const [hexInput, setHexInput] = useState('')
  const [rgb, setRgb]           = useState({ r: '', g: '', b: '' })
  const [cmyk, setCmyk]         = useState({ c: '', m: '', y: '', k: '' })
  const [mode, setMode]         = useState('complementary')
  const [copiedMain, setCopiedMain] = useState(false)
  const [focusedInput, setFocusedInput] = useState(null)

  const { hue, saturation, lightness } = hsl
  const [cr, cg, cb] = hslToRgb(hue, saturation, lightness)
  const currentHex = rgbToHex(cr, cg, cb)
  const harmonies  = getHarmonies(hue, saturation, lightness, mode)

  // Sync manual inputs whenever HSL changes
  useEffect(() => {
    setHexInput(currentHex.toUpperCase())
    setRgb({ r: cr, g: cg, b: cb })
    const [c, m, y, k] = rgbToCmyk(cr, cg, cb)
    setCmyk({ c, m, y, k })
  }, [hue, saturation, lightness])

  const applyRgb = (r, g, b) => {
    const clamped = [r, g, b].map(v => Math.max(0, Math.min(255, Number(v) || 0)))
    const [h, s, l] = rgbToHsl(...clamped)
    setHsl({ hue: h, saturation: s, lightness: l })
  }

  // HEX input
  const onHexChange = e => {
    const v = e.target.value
    setHexInput(v)
    if (/^#?[a-f0-9]{6}$/i.test(v)) {
      const parsed = hexToRgb(v)
      if (parsed) applyRgb(...parsed)
    }
  }

  // RGB inputs
  const onRgbChange = (key, val) => {
    const next = { ...rgb, [key]: val }
    setRgb(next)
    if (['r','g','b'].every(k => next[k] !== '' && !isNaN(next[k])))
      applyRgb(next.r, next.g, next.b)
  }

  // CMYK inputs
  const onCmykChange = (key, val) => {
    const next = { ...cmyk, [key]: val }
    setCmyk(next)
    if (['c','m','y','k'].every(k => next[k] !== '' && !isNaN(next[k]))) {
      const clamp = v => Math.max(0, Math.min(100, Number(v)))
      applyRgb(...cmykToRgb(clamp(next.c), clamp(next.m), clamp(next.y), clamp(next.k)))
    }
  }

  const onWheelChange = useCallback(({ hue: h, saturation: s }) => {
    setHsl(prev => ({ ...prev, hue: h, saturation: s }))
  }, [])

  const copyMain = () => {
    navigator.clipboard.writeText(currentHex.toUpperCase()).then(() => {
      setCopiedMain(true)
      setTimeout(() => setCopiedMain(false), 1400)
    }).catch(() => {})
  }

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', background: '#ffffff' }}>

      {/* ── Header ───────────────────────────────────────── */}
      <header style={{
        borderBottom: '3px solid #0d0d0d',
        padding: '0 clamp(1rem, 4vw, 3rem)',
        display: 'flex',
        alignItems: 'stretch',
        justifyContent: 'space-between',
      }}>
        <div style={{ padding: '18px 0' }}>
          <h1 style={{
            fontFamily: 'var(--font-head)',
            fontSize: 'clamp(2rem, 6vw, 3.5rem)',
            fontWeight: 900,
            letterSpacing: '-0.01em',
            lineHeight: 1,
            color: '#0d0d0d',
            textTransform: 'uppercase',
          }}>
            Colour Studio
          </h1>
          <p style={{
            ...label,
            marginTop: 5,
            fontSize: 10,
          }}>
            Harmony Generator
          </p>
        </div>

        {/* live colour strip in header */}
        <div style={{
          display: 'flex',
          alignItems: 'stretch',
          gap: 0,
          padding: '18px 0',
        }}>
          {harmonies.map(sw => (
            <div
              key={sw.hex}
              title={sw.hex.toUpperCase()}
              style={{
                width: 'clamp(18px, 2.5vw, 36px)',
                background: sw.hex,
                transition: 'background 0.3s',
              }}
            />
          ))}
        </div>
      </header>

      {/* ── Main ─────────────────────────────────────────── */}
      <main style={{
        maxWidth: 1100,
        margin: '0 auto',
        padding: 'clamp(1.5rem, 4vw, 3rem) clamp(1rem, 4vw, 3rem)',
        display: 'flex',
        flexDirection: 'column',
        gap: '3rem',
      }}>

        {/* ── Section: Picker ────────────────────────────── */}
        <section>
          <SectionLabel>Select Your Colour</SectionLabel>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '2px',
            border: '1.5px solid #0d0d0d',
          }}>

            {/* Wheel pane */}
            <div style={{ padding: '1.75rem', borderRight: '1.5px solid #0d0d0d', background: '#fff' }}>
              <p style={{ ...label, marginBottom: '1rem' }}>Colour Wheel</p>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <ColorWheel
                  hue={hue}
                  saturation={saturation}
                  lightness={lightness}
                  onChange={onWheelChange}
                />
                <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ ...label, minWidth: 48 }}>Light</span>
                  <input
                    type="range" min="5" max="95"
                    value={Math.round(lightness * 100)}
                    onChange={e => setHsl(prev => ({ ...prev, lightness: Number(e.target.value) / 100 }))}
                  />
                  <span style={{ ...label, minWidth: 28, textAlign: 'right' }}>
                    {Math.round(lightness * 100)}%
                  </span>
                </div>
                <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ ...label, minWidth: 48 }}>Sat</span>
                  <input
                    type="range" min="0" max="100"
                    value={Math.round(saturation * 100)}
                    onChange={e => setHsl(prev => ({ ...prev, saturation: Number(e.target.value) / 100 }))}
                  />
                  <span style={{ ...label, minWidth: 28, textAlign: 'right' }}>
                    {Math.round(saturation * 100)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Manual entry pane */}
            <div style={{ padding: '1.75rem', background: '#fff', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <p style={{ ...label, marginBottom: 0 }}>Manual Entry</p>

              {/* HEX */}
              <FieldGroup label="Hex Code">
                <input
                  style={{ ...textInput, borderColor: focusedInput === 'hex' ? '#0d0d0d' : '#e0e0de', fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 14, letterSpacing: '0.08em' }}
                  type="text"
                  value={hexInput}
                  onChange={onHexChange}
                  onFocus={() => setFocusedInput('hex')}
                  onBlur={() => setFocusedInput(null)}
                  placeholder="#FF6B35"
                  maxLength={7}
                  spellCheck={false}
                />
              </FieldGroup>

              {/* RGB */}
              <FieldGroup label="RGB (0–255)">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                  {['r','g','b'].map(k => (
                    <div key={k}>
                      <input
                        style={{ ...textInput, textAlign: 'center', borderColor: focusedInput === `rgb-${k}` ? '#0d0d0d' : '#e0e0de' }}
                        type="number" min="0" max="255"
                        value={rgb[k]}
                        onChange={e => onRgbChange(k, e.target.value)}
                        onFocus={() => setFocusedInput(`rgb-${k}`)}
                        onBlur={() => setFocusedInput(null)}
                        placeholder={k.toUpperCase()}
                      />
                      <div style={{ ...label, textAlign: 'center', marginTop: 3 }}>{k.toUpperCase()}</div>
                    </div>
                  ))}
                </div>
              </FieldGroup>

              {/* CMYK */}
              <FieldGroup label="CMYK (0–100)">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 6 }}>
                  {['c','m','y','k'].map(k => (
                    <div key={k}>
                      <input
                        style={{ ...textInput, textAlign: 'center', borderColor: focusedInput === `cmyk-${k}` ? '#0d0d0d' : '#e0e0de' }}
                        type="number" min="0" max="100"
                        value={cmyk[k]}
                        onChange={e => onCmykChange(k, e.target.value)}
                        onFocus={() => setFocusedInput(`cmyk-${k}`)}
                        onBlur={() => setFocusedInput(null)}
                        placeholder={k.toUpperCase()}
                      />
                      <div style={{ ...label, textAlign: 'center', marginTop: 3 }}>{k.toUpperCase()}</div>
                    </div>
                  ))}
                </div>
              </FieldGroup>
            </div>

            {/* Selected colour pane */}
            <div style={{ padding: '1.75rem', borderLeft: '1.5px solid #0d0d0d', background: '#fff' }}>
              <p style={{ ...label, marginBottom: '1rem' }}>Selected Colour</p>

              {/* Big swatch */}
              <div
                style={{
                  width: '100%',
                  aspectRatio: '1 / 0.85',
                  background: currentHex,
                  marginBottom: '1rem',
                  transition: 'background 0.2s',
                  border: '1.5px solid #e0e0de',
                }}
              />

              {/* Values block */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button
                  onClick={copyMain}
                  style={{
                    background: copiedMain ? '#0d0d0d' : 'transparent',
                    border: '1.5px solid #0d0d0d',
                    cursor: 'pointer',
                    padding: '10px 14px',
                    textAlign: 'left',
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={{
                    fontFamily: 'var(--font-head)',
                    fontWeight: 900,
                    fontSize: 22,
                    letterSpacing: '0.05em',
                    color: copiedMain ? '#fff' : '#0d0d0d',
                    textTransform: 'uppercase',
                  }}>
                    {copiedMain ? 'Copied!' : currentHex.toUpperCase()}
                  </span>
                  <span style={{ ...label, color: copiedMain ? '#aaa' : '#6a6a68' }}>Copy HEX</span>
                </button>

                <ValRow label="RGB"  value={`${cr}, ${cg}, ${cb}`} />
                <ValRow label="HSL"  value={`${Math.round(hue)}°, ${Math.round(saturation*100)}%, ${Math.round(lightness*100)}%`} />
                <ValRow label="CMYK" value={(() => { const [c,m,y,k] = rgbToCmyk(cr,cg,cb); return `${c}, ${m}, ${y}, ${k}` })()} />
              </div>
            </div>
          </div>
        </section>

        {/* ── Section: Harmonies ─────────────────────────── */}
        <section>
          <SectionLabel>Recommended Palettes</SectionLabel>

          {/* Mode tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', border: '1.5px solid #0d0d0d', marginBottom: '1.5rem' }}>
            {MODES.map(({ key, label: lbl }, i) => (
              <button
                key={key}
                onClick={() => setMode(key)}
                style={{
                  flex: '1 1 auto',
                  padding: '10px 8px',
                  background: mode === key ? '#0d0d0d' : '#fff',
                  border: 'none',
                  borderRight: i < MODES.length - 1 ? '1.5px solid #0d0d0d' : 'none',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-head)',
                  fontWeight: 800,
                  fontSize: 11,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: mode === key ? '#fff' : '#6a6a68',
                  transition: 'background 0.12s, color 0.12s',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => { if (mode !== key) { e.currentTarget.style.background = '#f0f0ee'; e.currentTarget.style.color = '#0d0d0d' }}}
                onMouseLeave={e => { if (mode !== key) { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#6a6a68' }}}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* Swatch grid */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {harmonies.map(sw => (
              <SwatchCard key={sw.role} {...sw} large />
            ))}
          </div>
        </section>

        {/* ── Section: Palette strip ─────────────────────── */}
        <section>
          <SectionLabel>Full Palette Preview</SectionLabel>
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${harmonies.length}, 1fr)`,
            border: '1.5px solid #0d0d0d',
            overflow: 'hidden',
            height: 120,
          }}>
            {harmonies.map(sw => (
              <div key={sw.hex} style={{
                background: sw.hex,
                borderRight: '1px solid rgba(0,0,0,0.1)',
                position: 'relative',
                display: 'flex',
                alignItems: 'flex-end',
                padding: '8px 6px',
              }}>
                <span style={{
                  fontFamily: 'var(--font-head)',
                  fontWeight: 800,
                  fontSize: 9,
                  letterSpacing: '0.1em',
                  color: sw.hsl[2] > 50 ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.75)',
                  textTransform: 'uppercase',
                }}>
                  {sw.hex.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer style={{
        borderTop: '1.5px solid #0d0d0d',
        padding: '1rem clamp(1rem, 4vw, 3rem)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ fontFamily: 'var(--font-head)', fontWeight: 900, fontSize: 14, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Colour Studio
        </span>
        <span style={{ ...label, fontSize: 10 }}>
          Click any swatch value to copy
        </span>
      </footer>
    </div>
  )
}

// ── Sub-components ──────────────────────────────────────────────────

function SectionLabel({ children }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      marginBottom: '1rem',
    }}>
      <h2 style={{
        fontFamily: 'var(--font-head)',
        fontWeight: 900,
        fontSize: 'clamp(1.25rem, 3vw, 1.75rem)',
        letterSpacing: '0.02em',
        textTransform: 'uppercase',
        color: '#0d0d0d',
        whiteSpace: 'nowrap',
      }}>
        {children}
      </h2>
      <div style={{ flex: 1, height: '2px', background: '#0d0d0d' }} />
    </div>
  )
}

function FieldGroup({ label: lbl, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <div style={{
        fontSize: 9,
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        color: '#6a6a68',
        fontFamily: 'var(--font-body)',
        fontWeight: 500,
      }}>
        {lbl}
      </div>
      {children}
    </div>
  )
}

function ValRow({ label: lbl, value }) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      borderBottom: '1px solid #e0e0de',
      paddingBottom: 6,
    }}>
      <span style={{
        fontSize: 9,
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        color: '#6a6a68',
        fontFamily: 'var(--font-body)',
        fontWeight: 500,
      }}>
        {lbl}
      </span>
      <span style={{
        fontFamily: 'var(--font-head)',
        fontWeight: 800,
        fontSize: 13,
        letterSpacing: '0.04em',
        color: '#0d0d0d',
      }}>
        {value}
      </span>
    </div>
  )
}
