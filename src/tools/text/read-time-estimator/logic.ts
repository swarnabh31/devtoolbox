export interface ReadTimeResult {
  words: number;
  characters: number;
  minutes: number;
  seconds: number;
  pages: number;
}

export function estimateReadTime(input: string, wpm: number): ReadTimeResult {
  const words = (input.trim().match(/\S+/g) ?? []).length;
  const characters = input.length;
  const safeWpm = Math.max(1, Math.floor(wpm));

  const minutes = words / safeWpm;
  const seconds = Math.round(minutes * 60);
  const pages = words / 250;

  return {
    words,
    characters,
    minutes: Math.round(minutes * 10) / 10,
    seconds,
    pages: Math.round(pages * 100) / 100,
  };
}