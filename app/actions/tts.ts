"use server"

import { TextToSpeechClient, protos } from "@google-cloud/text-to-speech"
import { GoogleGenAI } from "@google/genai"

// ─── Types ────────────────────────────────────────────────────────────────────

export interface GenerateSpeechParams {
  text: string
  voiceName: string
  languageCode: string
  audioEncoding?: string
  speakingRate?: number
  pitch?: number
  model?: string
  styleInstructions?: string
  effectsProfileId?: string
  volumeGainDb?: number
}

export type GenerateSpeechResult =
  | { success: true; audioContent: string; mimeType: string }
  | { success: false; error: string }

// ─── Constants ────────────────────────────────────────────────────────────────

const AUDIO_MIME_TYPES: Record<string, string> = {
  MP3: "audio/mpeg",
  LINEAR16: "audio/wav",
  OGG_OPUS: "audio/ogg; codecs=opus",
  ALAW: "audio/alaw",
  MULAW: "audio/basic",
}

const DEFAULT_MODEL = "gemini-2.5-pro-tts"
const DEFAULT_MIME_TYPE = "audio/mpeg"

// ─── Lazy Singletons ──────────────────────────────────────────────────────────

let _cloudTtsClient: TextToSpeechClient | null = null
let _geminiClient: GoogleGenAI | null = null

function getCloudTtsClient(): TextToSpeechClient {
  if (!_cloudTtsClient) {
    _cloudTtsClient = new TextToSpeechClient({ fallback: true })
  }
  return _cloudTtsClient
}

function getGeminiClient(): GoogleGenAI {
  if (!_geminiClient) {
    const project = process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT
    if (!project) {
      throw new Error(
        "Missing required environment variable: GOOGLE_CLOUD_PROJECT. " +
        "Add it to your .env.local file."
      )
    }
    const location = process.env.GOOGLE_CLOUD_LOCATION ?? "us-central1"
    _geminiClient = new GoogleGenAI({ vertexai: true, project, location })
  }
  return _geminiClient
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Returns the browser-compatible MIME type for a given Cloud TTS encoding key.
 */
function resolveCloudMimeType(encoding: string): string {
  return AUDIO_MIME_TYPES[encoding.toUpperCase()] ?? DEFAULT_MIME_TYPE
}

/**
 * Parses the sample rate from a Gemini MIME type string.
 * e.g. "audio/pcm;rate=24000" → 24000
 */
function parseSampleRate(mimeType: string, fallback = 24_000): number {
  const match = mimeType.match(/rate=(\d+)/i)
  return match ? parseInt(match[1], 10) : fallback
}

/**
 * Wraps raw PCM data in a RIFF/WAV container.
 * Gemini TTS returns 24 kHz, 16-bit, mono PCM by default.
 */
function pcmToWav(
  pcm: Buffer,
  sampleRate = 24_000,
  channels = 1,
  bitsPerSample = 16
): Buffer {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8
  const blockAlign = (channels * bitsPerSample) / 8
  const dataSize = pcm.length
  const wav = Buffer.alloc(44 + dataSize)

  wav.write("RIFF", 0, "ascii")
  wav.writeUInt32LE(36 + dataSize, 4)
  wav.write("WAVE", 8, "ascii")

  wav.write("fmt ", 12, "ascii")
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)              // PCM format
  wav.writeUInt16LE(channels, 22)
  wav.writeUInt32LE(sampleRate, 24)
  wav.writeUInt32LE(byteRate, 28)
  wav.writeUInt16LE(blockAlign, 32)
  wav.writeUInt16LE(bitsPerSample, 34)

  wav.write("data", 36, "ascii")
  wav.writeUInt32LE(dataSize, 40)
  pcm.copy(wav, 44)

  return wav
}

/**
 * Extracts a clean error message from any thrown value.
 */
function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === "string") return error
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as Record<string, unknown>).code === "number"
  ) {
    return `API error (code: ${(error as Record<string, unknown>).code})`
  }
  return "An unexpected error occurred."
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export async function generateSpeech(
  params: GenerateSpeechParams
): Promise<GenerateSpeechResult> {
  const {
    text,
    voiceName,
    languageCode,
    audioEncoding = "MP3",
    speakingRate = 1.0,
    pitch = 0.0,
    model = DEFAULT_MODEL,
    styleInstructions,
    effectsProfileId,
    volumeGainDb = 0.0,
  } = params

  if (!text.trim()) {
    return { success: false, error: "Text is required." }
  }

  const isGemini = model.startsWith("gemini")

  try {
    if (isGemini) {
      return await generateWithGemini({ text, voiceName, model, styleInstructions })
    }
    return await generateWithCloudTts({
      text, voiceName, languageCode, audioEncoding,
      speakingRate, pitch, effectsProfileId, volumeGainDb,
    })
  } catch (error) {
    console.error("[TTS] Unhandled error in generateSpeech:", error)
    return { success: false, error: extractErrorMessage(error) }
  }
}

// ─── Gemini TTS ───────────────────────────────────────────────────────────────

interface GeminiParams {
  text: string
  voiceName: string
  model: string
  styleInstructions?: string
}

async function generateWithGemini(params: GeminiParams): Promise<GenerateSpeechResult> {
  const { text, voiceName, model, styleInstructions } = params

  // Build the prompt: prepend style instructions if provided,
  // then convert (emotion) → [emotion] for Gemini affective cues.
  const prompt = buildGeminiPrompt(text, styleInstructions)

  const ai = getGeminiClient()

  const response = await ai.models.generateContent({
    model,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  })

  const audioPart = response.candidates?.[0]?.content?.parts?.find(
    (p) => p.inlineData?.mimeType?.startsWith("audio/")
  )

  if (!audioPart?.inlineData?.data) {
    throw new Error("Gemini TTS returned no audio data.")
  }

  const rawMime = (audioPart.inlineData.mimeType as string).toLowerCase()

  // Gemini returns raw PCM — wrap in a WAV container for browser playback.
  if (rawMime.includes("pcm") || rawMime.includes("l16")) {
    const sampleRate = parseSampleRate(rawMime)
    const pcm = Buffer.from(audioPart.inlineData.data as string, "base64")
    const wav = pcmToWav(pcm, sampleRate)
    return {
      success: true,
      audioContent: wav.toString("base64"),
      mimeType: "audio/wav",
    }
  }

  return {
    success: true,
    audioContent: audioPart.inlineData.data as string,
    mimeType: rawMime,
  }
}

function buildGeminiPrompt(text: string, styleInstructions?: string): string {
  // Replace (tag) with [tag] for Gemini affective/emotional cues
  const processedText = text.replace(/\(([^)]+)\)/g, "[$1]")
  if (styleInstructions?.trim()) {
    return `${styleInstructions.trim()}\n\n${processedText}`
  }
  return processedText
}

// ─── Google Cloud TTS ─────────────────────────────────────────────────────────

interface CloudTtsParams {
  text: string
  voiceName: string
  languageCode: string
  audioEncoding: string
  speakingRate: number
  pitch: number
  effectsProfileId?: string
  volumeGainDb: number
}

async function generateWithCloudTts(params: CloudTtsParams): Promise<GenerateSpeechResult> {
  const {
    text, voiceName, languageCode, audioEncoding,
    speakingRate, pitch, effectsProfileId, volumeGainDb,
  } = params

  const client = getCloudTtsClient()
  const isChirp = voiceName.toLowerCase().includes("chirp")

  const request: protos.google.cloud.texttospeech.v1.ISynthesizeSpeechRequest = {
    input: { text },
    voice: { name: voiceName, languageCode },
    audioConfig: {
      audioEncoding: audioEncoding.toUpperCase() as keyof typeof protos.google.cloud.texttospeech.v1.AudioEncoding,
      volumeGainDb,
    },
  }

  // speakingRate and pitch are not supported by Chirp3-HD voices.
  if (request.audioConfig && !isChirp) {
    request.audioConfig.speakingRate = speakingRate
    request.audioConfig.pitch = pitch
  }

  // effectsProfileId is optional; skip if not set.
  if (request.audioConfig && effectsProfileId && effectsProfileId !== "none") {
    request.audioConfig.effectsProfileId = [effectsProfileId]
  }

  const [response] = await client.synthesizeSpeech(request)

  if (!response.audioContent) {
    throw new Error("Google Cloud TTS returned no audio content.")
  }

  return {
    success: true,
    audioContent: Buffer.from(response.audioContent as Uint8Array).toString("base64"),
    mimeType: resolveCloudMimeType(audioEncoding),
  }
}
