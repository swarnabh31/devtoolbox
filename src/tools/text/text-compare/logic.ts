export interface CompareResult {
  wordsA: number;
  wordsB: number;
  uniqueWordsA: number;
  uniqueWordsB: number;
  commonWords: number;
  jaccard: number;
  levenshtein: number;
  charSimilarity: number;
  onlyInA: string[];
  onlyInB: string[];
}

function tokenize(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9']+/g) ?? [];
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const curr = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }
  return prev[n];
}

export function compareTexts(a: string, b: string): CompareResult {
  const wa = tokenize(a);
  const wb = tokenize(b);
  const setA = new Set(wa);
  const setB = new Set(wb);
  const common = [...setA].filter((w) => setB.has(w));
  const union = new Set([...setA, ...setB]);

  const jaccard = union.size === 0 ? 100 : (common.length / union.size) * 100;

  const dist = levenshtein(a, b);
  const maxLen = Math.max(a.length, b.length);
  const charSimilarity = maxLen === 0 ? 100 : (1 - dist / maxLen) * 100;

  return {
    wordsA: wa.length,
    wordsB: wb.length,
    uniqueWordsA: setA.size,
    uniqueWordsB: setB.size,
    commonWords: common.length,
    jaccard: Math.round(jaccard * 100) / 100,
    levenshtein: dist,
    charSimilarity: Math.round(charSimilarity * 100) / 100,
    onlyInA: [...setA].filter((w) => !setB.has(w)).sort(),
    onlyInB: [...setB].filter((w) => !setA.has(w)).sort(),
  };
}