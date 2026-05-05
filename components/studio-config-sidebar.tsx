"use client"

import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Slider } from "@/components/ui/slider"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TTS_MODELS, GEMINI_VOICES } from "@/lib/tts-data"

interface StudioConfigSidebarProps {
  model: string
  setModel: (val: string) => void
  voice: string
  setVoice: (val: string) => void
  volumeGainDb: number[]
  setVolumeGainDb: (val: number[]) => void
  fadeIn: number[]
  setFadeIn: (val: number[]) => void
  fadeOut: number[]
  setFadeOut: (val: number[]) => void
  onReset: () => void
  className?: string
}

export function StudioConfigSidebar({
  model,
  setModel,
  voice,
  setVoice,
  volumeGainDb,
  setVolumeGainDb,
  fadeIn,
  setFadeIn,
  fadeOut,
  setFadeOut,
  onReset,
  className,
}: StudioConfigSidebarProps) {
  return (
    <aside className={cn("w-full md:w-80 shrink-0 border-t border-border md:border-t-0 md:border-r overflow-y-auto", className)}>
      <div className="p-4">
        <Tabs defaultValue="edit" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="edit">Edit</TabsTrigger>
            <TabsTrigger value="chapters">Chapters</TabsTrigger>
            <TabsTrigger value="voices">Voices</TabsTrigger>
          </TabsList>

          <TabsContent value="edit" className="mt-5">
            <FieldGroup>
              {/* Audio Sliders */}
              <Field>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="volume">Volume</FieldLabel>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {volumeGainDb[0] > 0 ? `+${volumeGainDb[0].toFixed(1)}` : volumeGainDb[0].toFixed(1)} dB
                  </span>
                </div>
                <Slider
                  id="volume"
                  min={-16}
                  max={16}
                  step={0.1}
                  value={volumeGainDb}
                  onValueChange={setVolumeGainDb}
                  className="w-full"
                />
              </Field>

              <Field>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="fade-in">Fade In</FieldLabel>
                  <span className="text-sm text-muted-foreground tabular-nums">{fadeIn[0].toFixed(1)}s</span>
                </div>
                <Slider
                  id="fade-in"
                  min={0}
                  max={10}
                  step={0.1}
                  value={fadeIn}
                  onValueChange={setFadeIn}
                  className="w-full"
                />
              </Field>

              <Field>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="fade-out">Fade Out</FieldLabel>
                  <span className="text-sm text-muted-foreground tabular-nums">{fadeOut[0].toFixed(1)}s</span>
                </div>
                <Slider
                  id="fade-out"
                  min={0}
                  max={10}
                  step={0.1}
                  value={fadeOut}
                  onValueChange={setFadeOut}
                  className="w-full"
                />
              </Field>


              {/* Model Selection */}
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
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              {/* Voice Selection */}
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

              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  onClick={onReset}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RotateCcw className="size-4" />
                  Reset Values
                </Button>
              </div>
            </FieldGroup>
          </TabsContent>

          <TabsContent value="chapters" className="mt-5" />

          <TabsContent value="voices" className="mt-5" />
        </Tabs>
      </div>
    </aside>
  )
}
