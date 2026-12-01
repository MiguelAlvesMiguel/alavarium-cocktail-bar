// Light snow on one canvas: no blur, no shadows, capped pixel ratio, paused when hidden. Runs smooth on ordinary laptops.
export function startSnow(canvas: HTMLCanvasElement, count = 90) {
  const ctx = canvas.getContext('2d')!
  let w = 0, h = 0, raf = 0, alive = true, paused = false, last = performance.now()
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const size = () => {
    w = canvas.clientWidth; h = canvas.clientHeight
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  size()
  const n = w < 700 ? Math.round(count * 0.5) : count
  const flakes = Array.from({ length: n }, () => ({
    x: Math.random() * w, y: Math.random() * h, r: 0.8 + Math.random() * 2.4,
    v: 18 + Math.random() * 46, sway: Math.random() * 6.28, sw: 0.4 + Math.random() * 0.9, a: 0.35 + Math.random() * 0.6,
  }))
  const tick = (t: number) => {
    if (!alive) return
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (t - last) / 1000); last = t
    if (paused) return
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = '#fff'
    for (const f of flakes) {
      f.y += f.v * dt; f.sway += f.sw * dt; f.x += Math.sin(f.sway) * 14 * dt
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w }
      ctx.globalAlpha = f.a
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill()
    }
  }
  raf = requestAnimationFrame(tick)
  const onVis = () => { paused = document.hidden || manual }
  let manual = false
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('resize', size)
  return {
    pause(v: boolean) { manual = v; paused = v || document.hidden; if (v) ctx.clearRect(0, 0, w, h) },
    stop() { alive = false; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('resize', size) },
  }
}
