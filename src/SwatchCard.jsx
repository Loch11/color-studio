import { useState } from 'react'

export default function SwatchCard({ hex, rgb, cmyk, hsl, role, large }) {
  const [flash, setFlash] = useState(null)

  const copy = (text, label) => {
    navigator.clipboard.writeText(text).then(() => {
      setFlash(label)
      setTimeout(() => setFlash(null), 1400)
    }).catch(() => {})
  }

  return (
    <div style={{
      display: 'flex',
      border: '1.5px solid #0d0d0d',
      overflow: 'hidden',
      background: '#fff',
    }}>
      {/* Colour block */}
      <div style={{
        width: large ? 100 : 80,
        minHeight: large ? 90 : 72,
        background: hex,
        flexShrink: 0,
        transition: 'background 0.25s',
      }} />

      {/* Info */}
      <div style={{
        flex: 1,
        padding: '10px 14px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 2,
        minWidth: 0,
        borderLeft: '1.5px solid #0d0d0d',
      }}>
        <div style={{
          fontSize: 9,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: '#6a6a68',
          fontFamily: 'var(--font-body)',
          marginBottom: 2,
        }}>
          {role}
        </div>
        <div style={{
          fontSize: large ? 17 : 14,
          fontFamily: 'var(--font-head)',
          fontWeight: 800,
          letterSpacing: '0.04em',
          color: '#0d0d0d',
        }}>
          {hex.toUpperCase()}
        </div>
        <div style={{
          fontSize: 10,
          color: '#6a6a68',
          fontFamily: 'var(--font-body)',
          lineHeight: 1.6,
        }}>
          <span>RGB {rgb[0]}, {rgb[1]}, {rgb[2]}</span>
          <span style={{ margin: '0 6px', color: '#c8c8c6' }}>·</span>
          <span>HSL {hsl[0]}°, {hsl[1]}%, {hsl[2]}%</span>
          <br />
          <span>CMYK {cmyk[0]}, {cmyk[1]}, {cmyk[2]}, {cmyk[3]}</span>
        </div>
      </div>

      {/* Copy buttons */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        borderLeft: '1.5px solid #0d0d0d',
      }}>
        {[
          { label: 'HEX',  value: hex.toUpperCase() },
          { label: 'RGB',  value: `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})` },
          { label: 'CMYK', value: `cmyk(${cmyk[0]}%, ${cmyk[1]}%, ${cmyk[2]}%, ${cmyk[3]}%)` },
        ].map(({ label, value }, i, arr) => (
          <button
            key={label}
            onClick={() => copy(value, label)}
            style={{
              flex: 1,
              background: flash === label ? '#0d0d0d' : 'transparent',
              border: 'none',
              borderBottom: i < arr.length - 1 ? '1px solid #e0e0de' : 'none',
              padding: '0 14px',
              cursor: 'pointer',
              fontSize: 8,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: flash === label ? '#ffffff' : '#6a6a68',
              fontFamily: 'var(--font-body)',
              fontWeight: 500,
              minWidth: 52,
              transition: 'background 0.12s, color 0.12s',
            }}
            onMouseEnter={e => { if (flash !== label) { e.target.style.background = '#f0f0ee'; e.target.style.color = '#0d0d0d' }}}
            onMouseLeave={e => { if (flash !== label) { e.target.style.background = 'transparent'; e.target.style.color = '#6a6a68' }}}
          >
            {flash === label ? '✓' : label}
          </button>
        ))}
      </div>
    </div>
  )
}
