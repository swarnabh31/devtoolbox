export interface WordFrequency {
  word: string;
  count: number;
  percent: number;
}

export interface TextStats {
  totalWords: number;
  uniqueWords: number;
  totalCharacters: number;
  avgWordLength: number;
  longestWord: string;
  shortestWord: string;
  sentenceCount: number;
  avgSentenceLength: number;
  topWords: WordFrequency[];
  flesch: number;
  readingGrade: string;
}

const ABBREVIATIONS = [
  "mr", "mrs", "ms", "dr", "prof", "st", "sr", "jr", "rev", "hon",
  "gen", "capt", "col", "lt", "sgt", "vs", "etc", "e.g", "i.e",
  "approx", "incl", "dept", "misc", "al", "no", "fig", "vol",
];

function wordsOf(text: string): string[] {
  return text.match(/[\p{L}\p{N}'’]+/gu) ?? [];
}

function sentenceCount(text: string): number {
  const clean = ABBREVIATIONS.reduce((acc, ab) => {
    const escaped = ab.replace(".", "\\.");
    return acc.replace(new RegExp(`\\b${escaped}\\.`, "gi"), (m) => m.replace(".", "\u0000"));
  }, text);
  const parts = clean.split(/(?<=[.!?])(?:\s+|\n+|$)/);
  return parts.filter((s) => s.replace(/\u0000/g, "").trim().length > 0).length;
}

function countSyllables(word: string): number {
  const w = word.toLowerCase();
  const vowels = w.match(/[aeiouy]+/g) ?? [];
  let count = vowels.length;
  if (w.endsWith("e") && count > 1 && !/[aeiou]e$/.test(w)) {
    count--;
  }
  return Math.max(1, count);
}

export function analyzeText(input: string): TextStats {
  const words = wordsOf(input);
  const totalWords = words.length;
  const totalCharacters = input.length;
  const unique = new Set(words.map((w) => w.toLowerCase()));
  const uniqueWords = unique.size;
  const sentences = sentenceCount(input);
  const sentenceCountSafe = sentences > 0 ? sentences : (totalWords > 0 ? 1 : 0);

  const lengths = words.map((w) => w.length);
  const avgWordLength = totalWords > 0
    ? Math.round((lengths.reduce((s, l) => s + l, 0) / totalWords) * 100) / 100
    : 0;

  const longestWord = lengths.length > 0
    ? words.reduce((a, b) => (b.length > a.length ? b : a))
    : "";
  const shortestWord = lengths.length > 0
    ? words.reduce((a, b) => (b.length < a.length ? b : a))
    : "";

  const freq = new Map<string, number>();
  for (const w of words) {
    const key = w.toLowerCase();
    freq.set(key, (freq.get(key) ?? 0) + 1);
  }
  const topWords = [...freq.entries()]
    .map(([word, count]) => ({ word, count, percent: Math.round((count / totalWords) * 1000) / 10 }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, 10);

  const totalSyllables = words.reduce((s, w) => s + countSyllables(w), 0);
  const fleschRaw =
    totalWords > 0
      ? 206.835 -
        1.015 * (totalWords / sentenceCountSafe) -
        84.6 * (totalSyllables / (totalWords || 1))
      : 0;
  const flesch = Math.max(0, Math.min(100, Math.round(fleschRaw * 10) / 10));

  let readingGrade = "N/A";
  if (flesch >= 90) readingGrade = "Very Easy (5th grade)";
  else if (flesch >= 80) readingGrade = "Easy (6th grade)";
  else if (flesch >= 70) readingGrade = "Fairly Easy (7th grade)";
  else if (flesch >= 60) readingGrade = "Standard (8th-9th grade)";
  else if (flesch >= 50) readingGrade = "Fairly Difficult (10th-12th grade)";
  else if (flesch >= 30) readingGrade = "Difficult (College)";
  else readingGrade = "Very Difficult (College graduate)";

  return {
    totalWords,
    uniqueWords,
    totalCharacters,
    avgWordLength,
    longestWord,
    shortestWord,
    sentenceCount: sentences,
    avgSentenceLength: totalWords > 0
      ? Math.round((totalWords / sentenceCountSafe) * 100) / 100
      : 0,
    topWords,
    flesch,
    readingGrade,
  };
}