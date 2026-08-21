export interface SentenceStats {
  sentenceCount: number;
  paragraphCount: number;
  wordCount: number;
  avgSentenceLength: number;
  sentences: string[];
}

const ABBREVIATIONS = [
  "mr", "mrs", "ms", "dr", "prof", "st", "sr", "jr", "rev", "hon",
  "gen", "capt", "col", "lt", "sgt", "vs", "etc", "e.g", "i.e",
  "approx", "incl", "dept", "misc", "al", "no", "fig", "vol",
];

export function detectSentences(input: string): string[] {
  const text = input.replace(/\r\n/g, "\n").trim();
  if (!text) return [];

  const guarded = ABBREVIATIONS.reduce((acc, ab) => {
    const escaped = ab.replace(".", "\\.");
    return acc.replace(
      new RegExp(`\\b${escaped}\\.`, "gi"),
      (m) => m.replace(".", "\u0000")
    );
  }, text);

  const parts = guarded.split(/(?<=[.!?])(?:\s+|\n+|$)/);
  return parts
    .map((s) => s.replace(/\u0000/g, ".").trim())
    .filter((s) => s.length > 0);
}

export function sentenceStats(input: string): SentenceStats {
  const sentences = detectSentences(input);

  const paragraphs = input.split(/\n\s*\n/).filter((p) => p.trim() !== "").length;
  const paragraphCount = paragraphs > 0 ? paragraphs : input.trim() ? 1 : 0;

  const words = input.match(/[\p{L}\p{N}'’]+/gu) ?? [];
  const wordCount = words.length;
  const sentenceCount = sentences.length;
  const avgSentenceLength =
    sentenceCount > 0 ? Math.round((wordCount / sentenceCount) * 100) / 100 : 0;

  return {
    sentenceCount,
    paragraphCount,
    wordCount,
    avgSentenceLength,
    sentences,
  };
}