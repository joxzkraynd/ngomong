// ─── Models ──────────────────────────────────────────────────────────────────

export const TTS_MODELS = [
  { value: "gemini-3.1-flash-tts-preview",     label: "Gemini 3.1 Flash TTS (Preview)" },
  { value: "gemini-2.5-flash-tts",             label: "Gemini 2.5 Flash TTS" },
  { value: "gemini-2.5-flash-lite-preview-tts", label: "Gemini 2.5 Flash Lite TTS (Preview)" },
  { value: "gemini-2.5-pro-tts",               label: "Gemini 2.5 Pro TTS" },
];

// ─── Languages ────────────────────────────────────────────────────────────────

export const TTS_LANGUAGES = [
  { value: "af-ZA", label: "Afrikaans (South Africa)" },
  { value: "am-ET", label: "Amharic (Ethiopia)" },
  { value: "ar-XA", label: "Arabic (World)" },
  { value: "ar-EG", label: "Arabic (Egypt)" },
  { value: "az-AZ", label: "Azerbaijani (Azerbaijan)" },
  { value: "be-BY", label: "Belarusian (Belarus)" },
  { value: "bg-BG", label: "Bulgarian (Bulgaria)" },
  { value: "bn-BD", label: "Bengali (Bangladesh)" },
  { value: "ca-ES", label: "Catalan (Spain)" },
  { value: "ceb-PH", label: "Cebuano (Philippines)" },
  { value: "cmn-CN", label: "Chinese, Mandarin (China)" },
  { value: "cmn-TW", label: "Chinese, Mandarin (Taiwan)" },
  { value: "cs-CZ", label: "Czech (Czech Republic)" },
  { value: "da-DK", label: "Danish (Denmark)" },
  { value: "de-DE", label: "German (Germany)" },
  { value: "el-GR", label: "Greek (Greece)" },
  { value: "en-AU", label: "English (Australia)" },
  { value: "en-GB", label: "English (United Kingdom)" },
  { value: "en-IN", label: "English (India)" },
  { value: "en-US", label: "English (United States)" },
  { value: "es-419", label: "Spanish (Latin American)" },
  { value: "es-ES", label: "Spanish (Spain)" },
  { value: "es-MX", label: "Spanish (Mexico)" },
  { value: "es-US", label: "Spanish (US)" },
  { value: "et-EE", label: "Estonian (Estonia)" },
  { value: "eu-ES", label: "Basque (Spain)" },
  { value: "fa-IR", label: "Persian (Iran)" },
  { value: "fi-FI", label: "Finnish (Finland)" },
  { value: "fil-PH", label: "Filipino (Philippines)" },
  { value: "fr-CA", label: "French (Canada)" },
  { value: "fr-FR", label: "French (France)" },
  { value: "gl-ES", label: "Galician (Spain)" },
  { value: "gu-IN", label: "Gujarati (India)" },
  { value: "he-IL", label: "Hebrew (Israel)" },
  { value: "hi-IN", label: "Hindi (India)" },
  { value: "hr-HR", label: "Croatian (Croatia)" },
  { value: "hu-HU", label: "Hungarian (Hungary)" },
  { value: "hy-AM", label: "Armenian (Armenia)" },
  { value: "id-ID", label: "Indonesian (Indonesia)" },
  { value: "is-IS", label: "Icelandic (Iceland)" },
  { value: "it-IT", label: "Italian (Italy)" },
  { value: "ja-JP", label: "Japanese (Japan)" },
  { value: "jv-ID", label: "Javanese (Indonesia)" },
  { value: "ka-GE", label: "Georgian (Georgia)" },
  { value: "kk-KZ", label: "Kazakh (Kazakhstan)" },
  { value: "km-KH", label: "Khmer (Cambodia)" },
  { value: "kn-IN", label: "Kannada (India)" },
  { value: "ko-KR", label: "Korean (South Korea)" },
  { value: "lo-LA", label: "Lao (Laos)" },
  { value: "lt-LT", label: "Lithuanian (Lithuania)" },
  { value: "lv-LV", label: "Latvian (Latvia)" },
  { value: "mai-IN", label: "Maithili (India)" },
  { value: "mg-MG", label: "Malagasy (Madagascar)" },
  { value: "mk-MK", label: "Macedonian (North Macedonia)" },
  { value: "ml-IN", label: "Malayalam (India)" },
  { value: "mn-MN", label: "Mongolian (Mongolia)" },
  { value: "mr-IN", label: "Marathi (India)" },
  { value: "ms-MY", label: "Malay (Malaysia)" },
  { value: "my-MM", label: "Burmese (Myanmar)" },
  { value: "nb-NO", label: "Norwegian (Norway)" },
  { value: "ne-NP", label: "Nepali (Nepal)" },
  { value: "nl-NL", label: "Dutch (Netherlands)" },
  { value: "nn-NO", label: "Norwegian Nynorsk (Norway)" },
  { value: "or-IN", label: "Odia (India)" },
  { value: "pa-IN", label: "Punjabi (India)" },
  { value: "pl-PL", label: "Polish (Poland)" },
  { value: "ps-AF", label: "Pashto (Afghanistan)" },
  { value: "pt-BR", label: "Portuguese (Brazil)" },
  { value: "pt-PT", label: "Portuguese (Portugal)" },
  { value: "ro-RO", label: "Romanian (Romania)" },
  { value: "ru-RU", label: "Russian (Russia)" },
  { value: "sd-PK", label: "Sindhi (Pakistan)" },
  { value: "si-LK", label: "Sinhala (Sri Lanka)" },
  { value: "sk-SK", label: "Slovak (Slovakia)" },
  { value: "sl-SI", label: "Slovenian (Slovenia)" },
  { value: "sq-AL", label: "Albanian (Albania)" },
  { value: "sr-RS", label: "Serbian (Serbia)" },
  { value: "sv-SE", label: "Swedish (Sweden)" },
  { value: "sw-KE", label: "Swahili (Kenya)" },
  { value: "ta-IN", label: "Tamil (India)" },
  { value: "te-IN", label: "Telugu (India)" },
  { value: "th-TH", label: "Thai (Thailand)" },
  { value: "tr-TR", label: "Turkish (Turkey)" },
  { value: "uk-UA", label: "Ukrainian (Ukraine)" },
  { value: "ur-PK", label: "Urdu (Pakistan)" },
  { value: "vi-VN", label: "Vietnamese (Vietnam)" },
];



// ─── Gemini 3.1 Flash TTS Voices ─────────────────────────────────────────────
// Language-agnostic: pass the voice name directly to the API (no language prefix).

export const GEMINI_VOICES: { label: string; value: string; gender: "Male" | "Female" }[] = [
  { label: "Achernar (Female)", value: "Achernar", gender: "Female" },
  { label: "Achird (Male)", value: "Achird", gender: "Male" },
  { label: "Algenib (Male)", value: "Algenib", gender: "Male" },
  { label: "Algieba (Male)", value: "Algieba", gender: "Male" },
  { label: "Alnilam (Male)", value: "Alnilam", gender: "Male" },
  { label: "Aoede (Female)", value: "Aoede", gender: "Female" },
  { label: "Autonoe (Female)", value: "Autonoe", gender: "Female" },
  { label: "Callirrhoe (Female)", value: "Callirrhoe", gender: "Female" },
  { label: "Charon (Male)", value: "Charon", gender: "Male" },
  { label: "Despina (Female)", value: "Despina", gender: "Female" },
  { label: "Enceladus (Male)", value: "Enceladus", gender: "Male" },
  { label: "Erinome (Female)", value: "Erinome", gender: "Female" },
  { label: "Fenrir (Male)", value: "Fenrir", gender: "Male" },
  { label: "Gacrux (Female)", value: "Gacrux", gender: "Female" },
  { label: "Iapetus (Male)", value: "Iapetus", gender: "Male" },
  { label: "Kore (Female)", value: "Kore", gender: "Female" },
  { label: "Laomedeia (Female)", value: "Laomedeia", gender: "Female" },
  { label: "Leda (Female)", value: "Leda", gender: "Female" },
  { label: "Orus (Male)", value: "Orus", gender: "Male" },
  { label: "Puck (Male)", value: "Puck", gender: "Male" },
  { label: "Pulcherrima (Female)", value: "Pulcherrima", gender: "Female" },
  { label: "Rasalgethi (Male)", value: "Rasalgethi", gender: "Male" },
  { label: "Sadachbia (Male)", value: "Sadachbia", gender: "Male" },
  { label: "Sadaltager (Male)", value: "Sadaltager", gender: "Male" },
  { label: "Schedar (Male)", value: "Schedar", gender: "Male" },
  { label: "Sulafat (Female)", value: "Sulafat", gender: "Female" },
  { label: "Umbriel (Male)", value: "Umbriel", gender: "Male" },
  { label: "Vindemiatrix (Female)", value: "Vindemiatrix", gender: "Female" },
  { label: "Zephyr (Female)", value: "Zephyr", gender: "Female" },
  { label: "Zubenelgenubi (Male)", value: "Zubenelgenubi", gender: "Male" },
];

export const TTS_EFFECTS_PROFILES = [
  { label: "Default (None)", value: "none" },
  { label: "Headphone", value: "headphone-class-device" },
  { label: "Small Speaker (Bluetooth)", value: "small-bluetooth-speaker-class-device" },
  { label: "Smartphone Speaker", value: "handset-class-device" },
  { label: "Large Speaker (Home Cinema)", value: "large-home-entertainment-class-device" },
  { label: "Telephony (Narrowband)", value: "telephony-class-application" },
];

// ─── Audio Formats ────────────────────────────────────────────────────────────
// Supported by Google Cloud TTS. Gemini TTS always outputs WAV (PCM converted).

export const TTS_AUDIO_FORMATS = [
  { label: "MP3",         value: "MP3" },
  { label: "WAV (PCM)",   value: "LINEAR16" },
  { label: "OGG (Opus)",  value: "OGG_OPUS" },
  { label: "MULAW (8kHz)", value: "MULAW" },
  { label: "ALAW (8kHz)", value: "ALAW" },
];
// ─── Visual Branding ──────────────────────────────────────────────────────────
// Color palettes for the Orb component to differentiate voices.

export const ORB_PALETTES: [string, string][] = [
  ["#4F46E5", "#06B6D4"], // Indigo/Cyan
  ["#F43F5E", "#FB923C"], // Rose/Orange
  ["#10B981", "#2DD4BF"], // Emerald/Teal
  ["#8B5CF6", "#D946EF"], // Violet/Fuchsia
  ["#F59E0B", "#FACC15"], // Amber/Yellow
  ["#3B82F6", "#7DD3FC"], // Blue/Sky
  ["#EC4899", "#F472B6"], // Pink/Light Pink
  ["#84CC16", "#A3E635"], // Lime/Light Lime
];

export function getOrbColorsForVoice(voiceName?: string): [string, string] {
  if (!voiceName) return ORB_PALETTES[0];
  
  // Simple hash function to consistently map a voice name to a palette
  let hash = 0;
  for (let i = 0; i < voiceName.length; i++) {
    hash = voiceName.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const index = Math.abs(hash) % ORB_PALETTES.length;
  return ORB_PALETTES[index];
}
