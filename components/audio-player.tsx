"use client"

import * as React from "react"
import { Play, Pause } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// ─── Constants ─────────────────────────────────────────────────────────────────

const N_BARS = 100
const BAR_W = 3

// ─── Helpers ───────────────────────────────────────────────────────────────────

function fmt(s: number): string {
  if (!isFinite(s) || isNaN(s) || s < 0) return "0:00"
  return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`
}

async function decodeWaveform(url: string): Promise<number[]> {
  const buf = await (await fetch(url)).arrayBuffer()
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const actx = new (Ctx)() as AudioContext
  const decoded = await actx.decodeAudioData(buf)
  actx.close()
  const ch = decoded.getChannelData(0)
  const block = Math.floor(ch.length / N_BARS)
  const bars = Array.from({ length: N_BARS }, (_, i) => {
    let rms = 0
    for (let j = 0; j < block; j++) { const v = ch[i * block + j] ?? 0; rms += v * v }
    return Math.sqrt(rms / block)
  })
  const max = Math.max(...bars, 0.0001)
  // Power curve: makes quiet parts more visible
  return bars.map(v => Math.pow(v / max, 0.75))
}

// ─── Component ─────────────────────────────────────────────────────────────────

interface AudioPlayerProps { 
  src: string; 
  className?: string;
  onTimeUpdate?: (time: number) => void;
}

export function AudioPlayer({ src, className, onTimeUpdate }: AudioPlayerProps) {
  const audioRef = React.useRef<HTMLAudioElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const rafRef = React.useRef<number>(0)
  const rafTickRef = React.useRef(0)
  const isDragRef = React.useRef(false)
  const szRef = React.useRef({ w: 0, h: 0 })

  // Refs for zero-latency rAF reads
  const timeRef = React.useRef(0)
  const durRef = React.useRef(0)
  const barsRef = React.useRef<number[]>([])
  const loadingRef = React.useRef(false)
  const hoverRef = React.useRef<number | null>(null) // 0..1 ratio

  // React state — UI display only
  const [isPlaying, setIsPlaying] = React.useState(false)
  const [currentTime, setCurrentTime] = React.useState(0)
  const [duration, setDuration] = React.useState(0)
  const [hover, setHover] = React.useState<{ pct: number; time: number } | null>(null)
  const [isReady, setIsReady] = React.useState(false)
  const [prevSrc, setPrevSrc] = React.useState(src)

  // Reset state when src changes — happens during render to avoid extra effect cycles
  if (src !== prevSrc) {
    setPrevSrc(src)
    setIsPlaying(false)
    setIsReady(false)
    setCurrentTime(0)
    setDuration(0)
  }

  // ── Decode ─────────────────────────────────────────────────────────────────

  React.useEffect(() => {
    timeRef.current = 0
    durRef.current = 0
    barsRef.current = []
    loadingRef.current = true
    decodeWaveform(src)
      .then(b => {
        barsRef.current = b
        setIsReady(true)
      })
      .catch(() => { barsRef.current = [] })
      .finally(() => { loadingRef.current = false })
  }, [src])

  // ── Draw ───────────────────────────────────────────────────────────────────

  const draw = React.useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const W = canvas.clientWidth
    const H = canvas.clientHeight
    if (!W || !H) return

    if (szRef.current.w !== W || szRef.current.h !== H) {
      canvas.width = W * dpr
      canvas.height = H * dpr
      szRef.current = { w: W, h: H }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)

    const css = getComputedStyle(document.documentElement)
    const cPlayed = css.getPropertyValue("--foreground").trim() || "#000"
    const cUnplayed = css.getPropertyValue("--muted-foreground").trim() || "#888"

    const t = timeRef.current
    const dur = durRef.current
    const bars = barsRef.current
    const loading = loadingRef.current
    const progress = dur > 0 ? Math.min(1, t / dur) : 0
    const centerY = H / 2
    const step = W / N_BARS

    // ── Loading skeleton ────────────────────────────────────────────────────
    if (loading || bars.length === 0) {
      const tick = Date.now() / 400
      for (let i = 0; i < N_BARS; i++) {
        ctx.globalAlpha = 0.25 + Math.sin(tick + i * 0.2) * 0.1
        ctx.fillStyle = cUnplayed
        const x = step * i + (step - BAR_W) / 2
        ctx.beginPath(); ctx.roundRect(x, centerY - Math.max(3, 0.1 * H) / 2, BAR_W, Math.max(3, 0.1 * H), 1.5); ctx.fill()
      }
      ctx.globalAlpha = 1
      return
    }

    // ── Waveform bars ───────────────────────────────────────────────────────
    for (let i = 0; i < N_BARS; i++) {
      const barRatio = (i + 0.5) / N_BARS
      const amp = bars[i] ?? 0
      const barH = Math.max(3, amp * H * 0.85)
      const x = step * i + (step - BAR_W) / 2
      const isPlayed = barRatio <= progress

      if (isPlayed) {
        ctx.fillStyle = cPlayed
        ctx.globalAlpha = 1
      } else {
        ctx.fillStyle = cUnplayed
        ctx.globalAlpha = 0.35
      }

      ctx.beginPath(); ctx.roundRect(x, centerY - barH / 2, BAR_W, barH, 1.5); ctx.fill()
    }
    ctx.globalAlpha = 1
  }, [])

  // ── rAF loop ───────────────────────────────────────────────────────────────

  React.useEffect(() => {
    const loop = () => {
      const audio = audioRef.current
      if (audio) {
        if (isFinite(audio.duration) && audio.duration > 0) {
          durRef.current = audio.duration
        }
        if (!audio.paused && !isDragRef.current) {
          timeRef.current = audio.currentTime
          // Update display at ~15fps — smooth enough for time label
          if (rafTickRef.current % 4 === 0) {
            setCurrentTime(timeRef.current)
            onTimeUpdate?.(timeRef.current)
          }
          rafTickRef.current++
        }
      }
      draw()
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [draw])

  // ── Seek helpers ───────────────────────────────────────────────────────────

  const getRatio = (clientX: number): number => {
    const canvas = canvasRef.current
    if (!canvas) return 0
    const rect = canvas.getBoundingClientRect()
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
  }

  const seekToRatio = React.useCallback((ratio: number) => {
    const newTime = ratio * durRef.current
    timeRef.current = newTime
    setCurrentTime(newTime)
    if (audioRef.current) audioRef.current.currentTime = newTime
  }, [])

  // Mouse drag
  React.useEffect(() => {
    const onMove = (e: MouseEvent) => { if (isDragRef.current) seekToRatio(getRatio(e.clientX)) }
    const onUp = () => { isDragRef.current = false }
    document.addEventListener("mousemove", onMove)
    document.addEventListener("mouseup", onUp)
    return () => { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp) }
  }, [seekToRatio])

  // Touch drag
  React.useEffect(() => {
    const onMove = (e: TouchEvent) => { if (isDragRef.current && e.touches[0]) seekToRatio(getRatio(e.touches[0].clientX)) }
    const onEnd = () => { isDragRef.current = false }
    document.addEventListener("touchmove", onMove)
    document.addEventListener("touchend", onEnd)
    return () => { document.removeEventListener("touchmove", onMove); document.removeEventListener("touchend", onEnd) }
  }, [seekToRatio])

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handlePlayPause = () => {
    const el = audioRef.current; if (!el) return
    if (isPlaying) el.pause()
    else el.play().catch((e: Error) => console.error("[AudioPlayer]", e.message))
  }


  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const ratio = getRatio(e.clientX)
    hoverRef.current = ratio
    if (durRef.current > 0) setHover({ pct: ratio, time: ratio * durRef.current })
  }

  const handleCanvasLeave = () => {
    hoverRef.current = null
    setHover(null)
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className={cn("flex items-center gap-3 px-4 py-3", className)}>
      <audio
        ref={audioRef} src={src}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false)
          timeRef.current = 0; setCurrentTime(0)
          if (audioRef.current) audioRef.current.currentTime = 0
        }}
        onTimeUpdate={() => {
          const t = audioRef.current?.currentTime ?? 0
          timeRef.current = t; setCurrentTime(t)
          onTimeUpdate?.(t)
        }}
        onLoadedMetadata={() => {
          const d = audioRef.current?.duration
          const safe = d && isFinite(d) ? d : 0
          durRef.current = safe; setDuration(safe)
        }}
        onDurationChange={() => {
          const d = audioRef.current?.duration
          if (d && isFinite(d)) { durRef.current = d; setDuration(d) }
        }}
      />

      {/* Play / Pause */}
      <Button
        size="icon"
        className="h-9 w-9 rounded-full shrink-0 shadow-sm transition-transform active:scale-95"
        onClick={handlePlayPause}
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying
          ? <Pause className="h-4 w-4" />
          : <Play className="h-4 w-4 fill-current translate-x-[1px]" />
        }
      </Button>

      {/* Current time */}
      <span className="text-sm text-muted-foreground tabular-nums shrink-0 w-10 text-right select-none">
        {fmt(currentTime)}
      </span>

      {/* Waveform canvas — fixed layout, hover preview, click/drag to seek */}
      <div className="relative flex-1 min-w-0">
        <canvas
          ref={canvasRef}
          className={cn(
            "block w-full h-12 cursor-pointer transition-opacity duration-700",
            isReady ? "opacity-100" : "opacity-0"
          )}
          onMouseDown={e => { isDragRef.current = true; seekToRatio(getRatio(e.clientX)) }}
          onMouseMove={handleCanvasMouseMove}
          onMouseLeave={handleCanvasLeave}
          onTouchStart={e => { if (e.touches[0]) { isDragRef.current = true; seekToRatio(getRatio(e.touches[0].clientX)) } }}
          aria-label="Waveform — click or drag to seek"
          role="slider"
          aria-valuenow={Math.round(currentTime)}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
        />
        {/* Hover time tooltip */}
        {hover && (
          <div
            className="pointer-events-none absolute -top-7 -translate-x-1/2 rounded border bg-popover px-1.5 py-0.5 text-[11px] tabular-nums text-popover-foreground shadow-sm z-50 whitespace-nowrap"
            style={{ left: `${hover.pct * 100}%` }}
          >
            {fmt(hover.time)}
          </div>
        )}
      </div>

      {/* Duration */}
      <span className="text-sm text-muted-foreground tabular-nums shrink-0 w-10 select-none">
        {fmt(duration)}
      </span>
    </div>
  )
}
