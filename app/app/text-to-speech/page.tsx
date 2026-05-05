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
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { generateSpeech, type GenerateSpeechResult } from "@/app/actions/tts"
import { GEMINI_VOICES } from "@/lib/tts-data"
import { AudioPlayer } from "@/components/audio-player"
import { TTSEditor } from "@/components/tts-editor"
import { TTSConfigSidebar } from "@/components/tts-config-sidebar"
import { Spinner } from "@/components/ui/spinner"

// MIME type map for Cloud TTS audio formats
const AUDIO_MIME_TYPES: Record<string, string> = {
  MP3: "audio/mpeg",
  LINEAR16: "audio/wav",
  OGG_OPUS: "audio/ogg; codecs=opus",
  ALAW: "audio/alaw",
  MULAW: "audio/basic",
}

export default function Page() {
  const [text, setText] = React.useState("")
  const [model, setModel] = React.useState("gemini-3.1-flash-tts-preview")
  const [language, setLanguage] = React.useState("id-ID")
  const [voice, setVoice] = React.useState("Achernar")
  const [format, setFormat] = React.useState("LINEAR16")
  const [speed, setSpeed] = React.useState([1])
  const [pitch, setPitch] = React.useState([0])
  const [styleInstructions, setStyleInstructions] = React.useState("")
  const [effectsProfileId, setEffectsProfileId] = React.useState("none")
  const [volumeGainDb, setVolumeGainDb] = React.useState([0.0])
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [audioUrl, setAudioUrl] = React.useState<string | null>(null)

  const handleReset = () => {
    setModel("gemini-3.1-flash-tts-preview")
    setLanguage("id-ID")
    setVoice("Achernar")
    setFormat("LINEAR16")
    setSpeed([1])
    setPitch([0])
    setStyleInstructions("")
    setEffectsProfileId("none")
    setVolumeGainDb([0.0])
  }

  const handleGenerate = async () => {
    if (!text.trim()) return
    setIsGenerating(true)

    try {
      const result: GenerateSpeechResult = await generateSpeech({
        text,
        voiceName: voice,
        languageCode: language,
        audioEncoding: format,
        speakingRate: speed[0],
        pitch: pitch[0],
        model,
        styleInstructions: styleInstructions || undefined,
        effectsProfileId: effectsProfileId || undefined,
        volumeGainDb: volumeGainDb[0],
      })

      if (result.success) {
        const bytes = Uint8Array.from(atob(result.audioContent), (c) => c.charCodeAt(0))
        const isGemini = model.startsWith("gemini")
        const fallback = isGemini ? "audio/wav" : (AUDIO_MIME_TYPES[format.toUpperCase()] ?? "audio/mpeg")
        const blobMime = result.mimeType || fallback
        const blob = new Blob([bytes], { type: blobMime })

        if (audioUrl) URL.revokeObjectURL(audioUrl)
        setAudioUrl(URL.createObjectURL(blob))
      } else {
        alert(`Error: ${result.error}`)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred."
      alert(`Client error: ${message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleExport = () => {
    if (!audioUrl) return
    const isGemini = model.startsWith("gemini")
    const ext = isGemini ? "wav" : (format.toLowerCase() === "ogg_opus" ? "ogg" : format.toLowerCase())
    const a = document.createElement("a")
    a.href = audioUrl
    a.download = `tts-export.${ext}`
    a.click()
  }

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
            <BreadcrumbItem>
              <BreadcrumbPage>Playground</BreadcrumbPage>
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
        <main className="flex flex-1 flex-col overflow-hidden relative">
          <TTSEditor
            initialContent=""
            onContentChange={(_json, plainText) => setText(plainText)}
            activeAttrs={{
              model,
              voice,
              language,
              speed: speed[0],
              pitch: pitch[0],
              volumeGainDb: volumeGainDb[0],
            }}
            onActiveAttrsChange={(attrs) => {
              if (attrs.model) setModel(attrs.model)
              if (attrs.voice) setVoice(attrs.voice)
              if (attrs.language) setLanguage(attrs.language)
              if (attrs.speed !== undefined) setSpeed([attrs.speed])
              if (attrs.pitch !== undefined) setPitch([attrs.pitch])
              if (attrs.volumeGainDb !== undefined) setVolumeGainDb([attrs.volumeGainDb])
            }}
            generatingIndex={isGenerating ? 0 : null}
            talkingIndex={audioUrl ? 0 : null}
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
                {text.length.toLocaleString()} / 5,000
              </span>
              <Button onClick={handleGenerate} disabled={isGenerating || text.length === 0}>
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

          {audioUrl && (
            <div className="border-t border-border relative z-30 bg-background animate-in fade-in slide-in-from-bottom-2 duration-300">
              <AudioPlayer src={audioUrl} />
            </div>
          )}
        </main>

        <TTSConfigSidebar
          model={model}
          setModel={setModel}
          language={language}
          setLanguage={setLanguage}
          voice={voice}
          setVoice={setVoice}
          styleInstructions={styleInstructions}
          setStyleInstructions={setStyleInstructions}
          speed={speed}
          setSpeed={setSpeed}
          pitch={pitch}
          setPitch={setPitch}
          volumeGainDb={volumeGainDb}
          setVolumeGainDb={setVolumeGainDb}
          effectsProfileId={effectsProfileId}
          setEffectsProfileId={setEffectsProfileId}
          format={format}
          setFormat={setFormat}
          onReset={handleReset}
          className="md:border-l md:border-r-0"
        />
      </div>
    </>
  )
}
