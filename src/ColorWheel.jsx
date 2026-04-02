import { useEffect, useRef, useCallback } from 'react'

const SIZE = 260
const RADIUS = 124

export default function ColorWheel({ hue, saturation, lightness, onChange }) {
  const canvasRef = useRef(null)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const cx = SIZE / 2, cy = SIZE / 2

    ctx.clearRect(0, 0, SIZE, SIZE)

    for (let angle = 0; angle < 360; angle++) {
      const start = (angle - 0.5) * Math.PI / 180
      const end   = (angle + 1.5) * Math.PI / 180
      const grad  = ctx.createRadialGradient(cx, cy, 0, cx, cy, RADIUS)
      grad.addColorStop(0, `hsl(${angle}, 0%, ${lightness * 100}%)`)
      grad.addColorStop(1, `hsl(${angle}, 100%, ${lightness * 50}%)`)
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, RADIUS, start, end)
      ctx.closePath()
      ctx.fillStyle = grad
      ctx.fill()
    }

    // cursor ring
    const px = cx + Math.cos((hue - 90) * Math.PI / 180) * saturation * (RADIUS - 10)
    const py = cy + Math.sin((hue - 90) * Math.PI / 180) * saturation * (RADIUS - 10)
    ctx.beginPath()
    ctx.arc(px, py, 10, 0, Math.PI * 2)
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(px, py, 10, 0, Math.PI * 2)
    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }, [hue, saturation, lightness])

  useEffect(() => { draw() }, [draw])

  const getPos = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = SIZE / rect.width
    const scaleY = SIZE / rect.height
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    return {
      x: (clientX - rect.left) * scaleX - SIZE / 2,
      y: (clientY - rect.top)  * scaleY - SIZE / 2,
    }
  }

  const handleInteract = useCallback((e) => {
    e.preventDefault()
    const { x, y } = getPos(e)
    const dist = Math.sqrt(x * x + y * y)
    if (dist > RADIUS) return
    onChange({
      hue: ((Math.atan2(y, x) * 180 / Math.PI) + 90 + 360) % 360,
      saturation: Math.min(dist / RADIUS, 1),
    })
  }, [onChange])

  const handleMouseMove = useCallback((e) => {
    if (e.buttons !== 1) return
    handleInteract(e)
  }, [handleInteract])

  return (
    <canvas
      ref={canvasRef}
      width={SIZE}
      height={SIZE}
      style={{ cursor: 'crosshair', borderRadius: '50%', width: '100%', maxWidth: SIZE, display: 'block', touchAction: 'none' }}
      onClick={handleInteract}
      onMouseMove={handleMouseMove}
      onTouchStart={handleInteract}
      onTouchMove={handleInteract}
    />
  )
}
