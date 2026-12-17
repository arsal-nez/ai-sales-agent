const HINDI_PATTERN = /[ऀ-ॿ]/;
const TAMIL_PATTERN = /[஀-௿]/;
const TELUGU_PATTERN = /[ఀ-౿]/;
const KANNADA_PATTERN = /[ಀ-೿]/;
const BENGALI_PATTERN = /[ঀ-৿]/;

const HINGLISH_MARKERS = [
  "kya", "hai", "mein", "aap", "nahi", "kaise", "kitna", "bhai", "yaar",
  "accha", "theek", "acha", "haan", "ji", "kuch", "karo", "batao",
  "chahiye", "milega", "paisa", "rupee", "lakh", "crore", "sab",
];

export type DetectedLanguage =
  | "english"
  | "hindi"
  | "hinglish"
  | "tamil"
  | "telugu"
  | "kannada"
  | "bengali"
  | "unknown";

export function detectLanguage(text: string): DetectedLanguage {
  if (HINDI_PATTERN.test(text)) return "hindi";
  if (TAMIL_PATTERN.test(text)) return "tamil";
  if (TELUGU_PATTERN.test(text)) return "telugu";
  if (KANNADA_PATTERN.test(text)) return "kannada";
  if (BENGALI_PATTERN.test(text)) return "bengali";

  const words = text.toLowerCase().split(/\s+/);
  const hinglishCount = words.filter(w => HINGLISH_MARKERS.includes(w)).length;
  if (hinglishCount >= 2 || (words.length <= 5 && hinglishCount >= 1)) {
    return "hinglish";
  }

  if (/[a-zA-Z]/.test(text)) return "english";

  return "unknown";
}

export function getLanguageInstruction(lang: DetectedLanguage): string {
  switch (lang) {
    case "hindi":
      return "The user is writing in Hindi. Respond in Hindi (Devanagari script). Be warm and conversational.";
    case "hinglish":
      return "The user is writing in Hinglish (Hindi-English mix). Respond in Hinglish — mix Hindi and English naturally, using Roman script. Be casual and friendly.";
    case "tamil":
      return "The user is writing in Tamil. Respond in Tamil script. Be respectful and helpful.";
    case "telugu":
      return "The user is writing in Telugu. Respond in Telugu script. Be respectful and helpful.";
    case "kannada":
      return "The user is writing in Kannada. Respond in Kannada script. Be respectful and helpful.";
    case "bengali":
      return "The user is writing in Bengali. Respond in Bengali script. Be respectful and helpful.";
    default:
      return "";
  }
}
