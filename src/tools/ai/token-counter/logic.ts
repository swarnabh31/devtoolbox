export interface TokenEstimate {
  characterCount: number;
  wordCount: number;
  estimatedTokens: number;
  estimatedCostGeminiFlash: number;
  estimatedCostGpt4o: number;
  estimatedCostClaudeSonnet: number;
}

export function estimateTokens(text: string): TokenEstimate {
  const characterCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  // Standard heuristic: ~4 chars per token in English text
  const estimatedTokens = Math.ceil(characterCount / 4);

  // Pricing per 1M tokens (approximate reference rates)
  const estimatedCostGeminiFlash = (estimatedTokens / 1000000) * 0.075;
  const estimatedCostGpt4o = (estimatedTokens / 1000000) * 2.5;
  const estimatedCostClaudeSonnet = (estimatedTokens / 1000000) * 3.0;

  return {
    characterCount,
    wordCount,
    estimatedTokens,
    estimatedCostGeminiFlash,
    estimatedCostGpt4o,
    estimatedCostClaudeSonnet,
  };
}
