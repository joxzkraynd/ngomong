"use client"

import * as React from "react"
import Link from "next/link"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { generateSpeech, type GenerateSpeechResult } from "@/app/actions/tts"
import { GEMINI_VOICES } from "@/lib/tts-data"
import { TTSEditor } from "@/components/tts-editor"
import { StudioConfigSidebar } from "@/components/studio-config-sidebar"
import { Spinner } from "@/components/ui/spinner"
import { AudioTimeline } from "@/components/studio/audio-timeline"
import { getOrbColorsForVoice } from "@/lib/tts-data"

// MIME type map for Cloud TTS audio formats
const AUDIO_MIME_TYPES: Record<string, string> = {
  MP3: "audio/mpeg",
  LINEAR16: "audio/wav",
  OGG_OPUS: "audio/ogg; codecs=opus",
  ALAW: "audio/alaw",
  MULAW: "audio/basic",
}

export default function Page() {
  const [contentJson, setContentJson] = React.useState<string | Record<string, any>>("")
  const [plainText, setPlainText] = React.useState("")

  // Track active node attributes from the editor
  const [activeAttrs, setActiveAttrs] = React.useState<any>({
    model: "gemini-3.1-flash-tts-preview",
    voice: "Achernar",
    language: "id-ID",
    speed: 1,
    pitch: 0,
    volumeGainDb: 0,
    fadeIn: 0,
    fadeOut: 0,
  })

  const [isGenerating, setIsGenerating] = React.useState(false)
  const [generatingIndex, setGeneratingIndex] = React.useState<number | null>(null)
  const [talkingIndex, setTalkingIndex] = React.useState<number | null>(null)
  const [blockDurations, setBlockDurations] = React.useState<number[]>([])
  const [audioUrl, setAudioUrl] = React.useState<string | null>(null)
  const [format, setFormat] = React.useState("LINEAR16")

  const [editor, setEditor] = React.useState<any>(null)
  const [generatedBlocks, setGeneratedBlocks] = React.useState<Record<number, boolean>>({})
  const [audioBuffersMap, setAudioBuffersMap] = React.useState<Record<number, AudioBuffer>>({})
  const [isPlaying, setIsPlaying] = React.useState(false)
  const [currentTime, setCurrentTime] = React.useState(0)
  const audioRef = React.useRef<HTMLAudioElement | null>(null)

  const totalDuration = React.useMemo(() => {
    return Object.values(audioBuffersMap).reduce((acc, buf) => acc + buf.duration, 0)
  }, [audioBuffersMap])

  const handleReorder = (startIndex: number, endIndex: number) => {
    if (!editor) return
    const json = editor.getJSON()
    if (!json.content) return

    const result = Array.from(json.content)
    const [removed] = result.splice(startIndex, 1)
    result.splice(endIndex, 0, removed)

    editor.commands.setContent({
      type: 'doc',
      content: result
    })

    // Reorder generated state and buffers
    setGeneratedBlocks(prev => {
      const next = { ...prev }
      const blocks = Object.keys(next).map(Number).sort((a, b) => a - b)
      const newGenerated: Record<number, boolean> = {}

      // This is a simplified reorder logic for the maps
      // In a real app we'd want to track by stable block IDs
      setAudioBuffersMap(prevBuffers => {
        const nextBuffers: Record<number, AudioBuffer> = {}
        const bufferIndices = Array.from({ length: result.length }, (_, i) => i)

        // Map old indices to new indices
        // Since we reordered the 'result' array, we need to shift the maps
        // A better way is to use stable IDs in the editor blocks.
        // For now, let's just clear if reordered to avoid complexity, 
        // OR better: handle it if it's just a single move.
        return {} // Clearing for simplicity in this iteration as requested "Clear generated state on reorder"
      })

      return {}
    })

    setAudioUrl(null)
    setBlockDurations([])
  }

  const { open, setOpen } = useSidebar()
  const wasOpen = React.useRef(open)

  React.useEffect(() => {
    wasOpen.current = open
    const timer = setTimeout(() => setOpen(false), 100)
    return () => {
      clearTimeout(timer)
      if (wasOpen.current) setOpen(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleReset = () => {
    setActiveAttrs((prev: any) => ({
      ...prev,
      model: "gemini-3.1-flash-tts-preview",
      voice: "Achernar",
      language: "id-ID",
      volumeGainDb: 0,
      fadeIn: 0,
      fadeOut: 0,
    }))
  }

  const handleAttrChange = (updates: any) => {
    setActiveAttrs((prev: any) => ({ ...prev, ...updates }))
  }

  const handleGenerate = async () => {
    const json = contentJson as any
    if (!json || !json.content || !Array.isArray(json.content)) return

    const { extractTextFromNode, mergeAudioBuffers, audioBufferToWavBlob } = await import("@/lib/audio-utils")

    const blocks = json.content.map((node: any) => ({
      text: extractTextFromNode(node).trim(),
      attrs: node.attrs || {}
    })).filter((block: any) => block.text.length > 0)

    if (blocks.length === 0) return

    setIsGenerating(true)

    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const audioBuffers: AudioBuffer[] = []
      const durations: number[] = []
      const newBuffersMap: Record<number, AudioBuffer> = {}

      for (let i = 0; i < blocks.length; i++) {
        setGeneratingIndex(i)
        const block = blocks[i]

        const model = block.attrs.model || "gemini-3.1-flash-tts-preview"
        const voice = block.attrs.voice || "Achernar"
        const language = block.attrs.language || "id-ID"
        const speed = block.attrs.speed ?? 1
        const pitch = block.attrs.pitch ?? 0
        const volumeGainDb = block.attrs.volumeGainDb ?? 0

        const result: GenerateSpeechResult = await generateSpeech({
          text: block.text,
          voiceName: voice,
          languageCode: language,
          audioEncoding: "LINEAR16",
          speakingRate: speed,
          pitch: pitch,
          model: model,
          volumeGainDb: volumeGainDb,
        })

        if (result.success) {
          const bytes = Uint8Array.from(atob(result.audioContent), (c) => c.charCodeAt(0))
          const audioBuffer = await audioContext.decodeAudioData(bytes.buffer)
          audioBuffers.push(audioBuffer)
          durations.push(audioBuffer.duration)
          newBuffersMap[i] = audioBuffer

          setGeneratedBlocks(prev => ({ ...prev, [i]: true }))
          setAudioBuffersMap(prev => ({ ...prev, [i]: audioBuffer }))
        } else {
          throw new Error(`Failed to generate part ${i + 1}: ${result.error}`)
        }
      }

      setGeneratingIndex(null)
      setBlockDurations(durations)

      if (audioBuffers.length === 0) {
        throw new Error("No audio was generated.")
      }

      const mergedBuffer = mergeAudioBuffers(audioContext, audioBuffers)
      const wavBlob = audioBufferToWavBlob(mergedBuffer)

      if (audioUrl) URL.revokeObjectURL(audioUrl)
      setAudioUrl(URL.createObjectURL(wavBlob))
    } catch (err) {
      setGeneratingIndex(null)
      const message = err instanceof Error ? err.message : "An unexpected error occurred."
      alert(`Client error: ${message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleTimeUpdate = (time: number) => {
    setCurrentTime(time)
    if (blockDurations.length === 0) return
    let accumulated = 0
    let index = -1
    for (let i = 0; i < blockDurations.length; i++) {
      accumulated += blockDurations[i]
      if (time < accumulated) {
        index = i
        break
      }
    }
    setTalkingIndex(index !== -1 ? index : null)
  }

  const handleTogglePlay = () => {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play().catch(console.error)
    }
  }

  const handleSeek = (time: number) => {
    if (!audioRef.current) return
    audioRef.current.currentTime = time
    setCurrentTime(time)
  }

  const handleExport = () => {
    if (!audioUrl) return
    const a = document.createElement("a")
    a.href = audioUrl
    a.download = `tts-export.wav`
    a.click()
  }

  const timelineBlocks = React.useMemo(() => {
    const json = contentJson as any
    if (!json || !json.content || !Array.isArray(json.content)) return []

    const getText = (node: any): string => {
      if (node.text) return node.text
      if (node.content && Array.isArray(node.content)) {
        return node.content.map(getText).join("")
      }
      return ""
    }

    return json.content.map((node: any, index: number) => ({
      id: `block-${index}`,
      text: getText(node).trim(),
      voice: node.attrs?.voice || "Achernar",
      isGenerated: !!generatedBlocks[index],
      isPlaying: talkingIndex === index,
      isGenerating: generatingIndex === index,
      buffer: audioBuffersMap[index]
    }))
  }, [contentJson, generatedBlocks, talkingIndex, generatingIndex, audioBuffersMap])

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-2 data-vertical:h-4 data-vertical:self-auto"
        />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden md:block">
              <BreadcrumbLink asChild>
                <Link href="/app">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden md:block" />
            <BreadcrumbItem className="hidden md:block">
              <BreadcrumbLink asChild>
                <Link href="/app/studio">Studio</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden md:block" />
            <BreadcrumbItem>
              <BreadcrumbPage>Project</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => window.open("/docs", "_blank")}
          >
            Docs
          </Button>
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={!audioUrl}
          >
            Export
          </Button>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row overflow-hidden min-h-0">
        <StudioConfigSidebar
          model={activeAttrs.model || ""}
          setModel={(val) => handleAttrChange({ model: val })}
          voice={activeAttrs.voice || ""}
          setVoice={(val) => handleAttrChange({ voice: val })}
          volumeGainDb={[activeAttrs.volumeGainDb || 0]}
          setVolumeGainDb={(val) => handleAttrChange({ volumeGainDb: val[0] })}
          fadeIn={[activeAttrs.fadeIn || 0]}
          setFadeIn={(val) => handleAttrChange({ fadeIn: val[0] })}
          fadeOut={[activeAttrs.fadeOut || 0]}
          setFadeOut={(val) => handleAttrChange({ fadeOut: val[0] })}
          onReset={handleReset}
          className="md:border-l-0 md:border-r"
        />

        <main className="flex flex-1 flex-col overflow-hidden relative">
          <TTSEditor
            initialContent={contentJson}
            onContentChange={(json, text) => {
              setContentJson(json)
              setPlainText(text)
            }}
            onCreate={setEditor}
            activeAttrs={activeAttrs}
            onActiveAttrsChange={setActiveAttrs}
            generatingIndex={generatingIndex}
            talkingIndex={talkingIndex}
          />


          {/* Generation Footer */}
          <div className="border-t border-border p-4 bg-background flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">
                10,000 credits remaining
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground tabular-nums">
                {plainText.length.toLocaleString()} / 5,000
              </span>
              <Button onClick={handleGenerate} disabled={isGenerating || plainText.length === 0}>
                {isGenerating ? (
                  <>
                    <Spinner className="size-4" size={16} />
                    Generating
                  </>
                ) : (
                  "Generate"
                )}
              </Button>
            </div>
          </div>

          <audio
            ref={audioRef}
            src={audioUrl || undefined}
            onTimeUpdate={(e) => handleTimeUpdate((e.target as HTMLAudioElement).currentTime)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => {
              setIsPlaying(false)
              setCurrentTime(0)
            }}
          />
        </main>
      </div>

      {/* Audio Timeline Editor - Only in Studio */}
      <AudioTimeline
        blocks={timelineBlocks}
        onReorder={handleReorder}
        onSelectBlock={(index) => {
          if (editor) {
            editor.commands.focus()
          }
        }}
        activeIndex={talkingIndex}
        generatingIndex={generatingIndex}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        currentTime={currentTime}
        totalDuration={totalDuration}
        onSeek={handleSeek}
      />
    </>
  )
}
