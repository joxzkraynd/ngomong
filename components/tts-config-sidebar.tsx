"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import {
  TTS_MODELS,
  TTS_LANGUAGES,
  TTS_AUDIO_FORMATS,
  TTS_EFFECTS_PROFILES,
  GEMINI_VOICES,
} from "@/lib/tts-data"
import { cn } from "@/lib/utils"

interface TTSConfigSidebarProps {
  model: string
  setModel: (val: string) => void
  language: string
  setLanguage: (val: string) => void
  voice: string
  setVoice: (val: string) => void
  styleInstructions: string
  setStyleInstructions: (val: string) => void
  speed: number[]
  setSpeed: (val: number[]) => void
  pitch: number[]
  setPitch: (val: number[]) => void
  volumeGainDb: number[]
  setVolumeGainDb: (val: number[]) => void
  effectsProfileId: string
  setEffectsProfileId: (val: string) => void
  format: string
  setFormat: (val: string) => void
  onReset: () => void
  className?: string
}

export function TTSConfigSidebar({
  model,
  setModel,
  language,
  setLanguage,
  voice,
  setVoice,
  styleInstructions,
  setStyleInstructions,
  speed,
  setSpeed,
  pitch,
  setPitch,
  volumeGainDb,
  setVolumeGainDb,
  effectsProfileId,
  setEffectsProfileId,
  format,
  setFormat,
  onReset,
  className,
}: TTSConfigSidebarProps) {
  return (
    <aside className={cn("w-full md:w-80 shrink-0 border-t border-border md:border-t-0 md:border-r overflow-y-auto", className)}>
      <div className="p-4">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="model">Model</FieldLabel>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger id="model" className="w-full">
                <SelectValue placeholder="Select an engine" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Available Models</SelectLabel>
                  {TTS_MODELS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="language">Language / Locale</FieldLabel>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger id="language" className="w-full">
                <SelectValue placeholder="Select a language" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Languages</SelectLabel>
                  {TTS_LANGUAGES.map((lang) => (
                    <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="voice">Voice</FieldLabel>
            <Select value={voice} onValueChange={setVoice}>
              <SelectTrigger id="voice" className="w-full">
                <SelectValue placeholder="Select a voice" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Female</SelectLabel>
                  {GEMINI_VOICES.filter(v => v.gender === "Female").map((v) => (
                    <SelectItem key={v.value} value={v.value}>{v.label}</SelectItem>
                  ))}
                </SelectGroup>
                <SelectGroup>
                  <SelectLabel>Male</SelectLabel>
                  {GEMINI_VOICES.filter(v => v.gender === "Male").map((v) => (
                    <SelectItem key={v.value} value={v.value}>{v.label}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="style-instructions">Style Instructions</FieldLabel>
            <Textarea
              id="style-instructions"
              placeholder="e.g. Speak in a calm, friendly tone. Add slight excitement when mentioning good news."
              value={styleInstructions}
              onChange={(e) => setStyleInstructions(e.target.value)}
              className="min-h-[80px] resize-none"
            />
          </Field>

          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="speed">Speaking Rate</FieldLabel>
              <span className="text-sm text-muted-foreground tabular-nums">
                {speed[0].toFixed(2)}x
              </span>
            </div>
            <Slider
              id="speed"
              value={speed}
              onValueChange={setSpeed}
              min={0.25}
              max={4.0}
              step={0.05}
              className="w-full"
            />
          </Field>

          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="pitch">Pitch</FieldLabel>
              <span className="text-sm text-muted-foreground tabular-nums">
                {pitch[0] > 0 ? `+${pitch[0]}` : pitch[0]}%
              </span>
            </div>
            <Slider
              id="pitch"
              value={pitch}
              onValueChange={setPitch}
              min={-20.0}
              max={20.0}
              step={0.5}
              className="w-full"
            />
          </Field>

          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="volume">Volume Gain</FieldLabel>
              <span className="text-sm text-muted-foreground tabular-nums">
                {volumeGainDb[0] > 0 ? `+${volumeGainDb[0]}` : volumeGainDb[0]} dB
              </span>
            </div>
            <Slider
              id="volume"
              value={volumeGainDb}
              onValueChange={setVolumeGainDb}
              min={-16.0}
              max={16.0}
              step={0.5}
              className="w-full"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="effects">Audio Effects Profile</FieldLabel>
            <Select value={effectsProfileId} onValueChange={setEffectsProfileId}>
              <SelectTrigger id="effects" className="w-full">
                <SelectValue placeholder="None (Default)" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {TTS_EFFECTS_PROFILES.map((p) => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="format">Audio Encoding</FieldLabel>
            <Select value={format} onValueChange={setFormat}>
              <SelectTrigger id="format" className="w-full">
                <SelectValue placeholder="Select a format" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {TTS_AUDIO_FORMATS.map((f) => (
                    <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <div className="flex justify-end">
            <Button variant="ghost" onClick={onReset} className="gap-2 text-muted-foreground hover:text-foreground">
              <RotateCcw className="size-4" />
              Reset Values
            </Button>
          </div>
        </FieldGroup>
      </div>
    </aside>
  )
}
