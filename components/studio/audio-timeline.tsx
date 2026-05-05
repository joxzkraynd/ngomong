"use client"

interface AudioTimelineProps {
  duration?: number
  pixelsPerSecond?: number
}

export function AudioTimeline({
  duration = 60,
  pixelsPerSecond = 60,
}: AudioTimelineProps) {
  const stepsPerSecond = 4
  const totalSteps = duration * stepsPerSecond
  const totalWidth = duration * pixelsPerSecond

  const sidePadding = 80

  return (
    // ✅ IKUT LAYOUT PAGE
    <div className="mx-auto w-full max-w-7xl px-4">

      {/* SCROLL AREA */}
      <div className="w-full overflow-x-auto">
        <div
          className="relative"
          style={{ width: totalWidth + sidePadding * 2 }}
        >
          {/* ===== GARIS ATAS ===== */}
          <div
            className="absolute top-0 h-px bg-border/70"
            style={{
              left: sidePadding,
              width: totalWidth,
            }}
          />

          {/* ===== RULER ===== */}
          <div className="relative h-12">
            {Array.from({ length: totalSteps + 1 }).map((_, i) => {
              const time = i / stepsPerSecond
              const isSecond = i % stepsPerSecond === 0
              const x = time * pixelsPerSecond + sidePadding

              return (
                <div key={i}>
                  {/* DOT */}
                  <div
                    className={`absolute top-3 rounded-full bg-border ${isSecond
                        ? "w-2 h-2"
                        : "w-1.5 h-1.5 opacity-60"
                      }`}
                    style={{
                      left: x,
                      transform: "translateX(-50%)",
                    }}
                  />

                  {/* LABEL */}
                  {isSecond && (
                    <span
                      className="absolute top-6 text-xs text-muted-foreground"
                      style={{
                        left: x,
                        transform: "translateX(-50%)",
                      }}
                    >
                      {formatTime(time)}
                    </span>
                  )}
                </div>
              )
            })}
          </div>

          {/* ===== TRACK ===== */}
          <div
            className="h-24 border-t border-border relative"
            style={{
              marginLeft: sidePadding,
              marginRight: sidePadding,
            }}
          >
            <div className="absolute top-0 bottom-0 w-[2px] bg-red-500 left-[100px]" />
          </div>
        </div>
      </div>
    </div>
  )
}

function formatTime(seconds: number) {
  const total = Math.floor(seconds)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, "0")}`
}