export type ChunkStrategy = "character" | "word" | "sentence";

export interface ChunkOptions {
  size: number;
  overlap: number;
  strategy: ChunkStrategy;
}

export interface Chunk {
  index: number;
  start: number;
  end: number;
  words: number;
  content: string;
}

export interface ChunkStats {
  count: number;
  avgLength: number;
  totalWords: number;
}

function clampOverlap(size: number, overlap: number): number {
  return Math.max(0, Math.min(overlap, Math.max(0, size - 1)));
}

function wordCountOf(text: string): number {
  const m = text.match(/\S+/g);
  return m ? m.length : 0;
}

function chunkByCharacter(text: string, size: number, overlap: number): Chunk[] {
  const step = Math.max(1, size - overlap);
  const chunks: Chunk[] = [];
  for (let start = 0; start < text.length; start += step) {
    const end = Math.min(text.length, start + size);
    chunks.push({
      index: chunks.length,
      start,
      end,
      words: wordCountOf(text.slice(start, end)),
      content: text.slice(start, end),
    });
    if (end >= text.length) break;
  }
  return chunks;
}

function chunkByWord(text: string, size: number, overlap: number): Chunk[] {
  const tokens = text.match(/\S+\s*/g) ?? [];
  const step = Math.max(1, size - overlap);
  const chunks: Chunk[] = [];

  let charStart = 0;
  for (let start = 0; start < tokens.length; start += step) {
    const end = Math.min(tokens.length, start + size);
    const content = tokens.slice(start, end).join("");
    let charEnd = charStart;
    for (let i = start; i < end; i++) charEnd += tokens[i].length;
    chunks.push({
      index: chunks.length,
      start: charStart,
      end: charEnd,
      words: end - start,
      content,
    });
    charStart = charEnd - (overlap > 0 ? tokens.slice(Math.max(start, end - overlap), end).join("").length : 0);
    if (end >= tokens.length) break;
  }
  return chunks;
}

function splitSentences(text: string): string[] {
  const m = text.match(/[^.!?]+(?:[.!?]+|$)/g);
  return m ? m.filter((s) => s.trim().length > 0) : [text];
}

function chunkBySentence(text: string, size: number, overlap: number): Chunk[] {
  const sents = splitSentences(text);
  const sentWords = sents.map((s) => wordCountOf(s));

  const prefix: number[] = [0];
  for (const w of sentWords) prefix.push(prefix[prefix.length - 1] + w);

  const chunks: Chunk[] = [];
  let start = 0;
  while (start < sents.length) {
    let end = start;
    let total = 0;
    while (end < sents.length && total + sentWords[end] <= size) {
      total += sentWords[end];
      end++;
    }
    if (end === start) end = start + 1;

    const content = sents.slice(start, end).join("");
    chunks.push({
      index: chunks.length,
      start: prefix[start],
      end: prefix[end],
      words: prefix[end] - prefix[start],
      content,
    });

    let dropped = 0;
    let next = end;
    while (next < sents.length && dropped < overlap) {
      dropped += sentWords[next];
      next++;
    }
    if (next <= start) next = start + 1;
    start = next;
  }
  return chunks;
}

export function chunkDocument(text: string, opts: ChunkOptions): Chunk[] {
  const clean = text.trim();
  if (!clean) return [];
  const size = Math.max(1, opts.size);
  const overlap = clampOverlap(size, opts.overlap);
  switch (opts.strategy) {
    case "character":
      return chunkByCharacter(clean, size, overlap);
    case "word":
      return chunkByWord(clean, size, overlap);
    case "sentence":
      return chunkBySentence(clean, size, overlap);
    default:
      return chunkByCharacter(clean, size, overlap);
  }
}

export function computeStats(chunks: Chunk[]): ChunkStats {
  if (chunks.length === 0) return { count: 0, avgLength: 0, totalWords: 0 };
  const totalChars = chunks.reduce((sum, c) => sum + c.content.length, 0);
  const totalWords = chunks.reduce((sum, c) => sum + c.words, 0);
  return {
    count: chunks.length,
    avgLength: Math.round(totalChars / chunks.length),
    totalWords,
  };
}

export function formatChunksNumbered(chunks: Chunk[]): string {
  return chunks.map((c) => `[Chunk ${c.index}] (${c.start}–${c.end})\n${c.content}`).join("\n\n");
}

export interface OverlapSplit {
  head: string;
  dim: string;
}

export function splitOverlap(
  content: string,
  overlap: number,
  strategy: ChunkStrategy
): OverlapSplit {
  if (overlap <= 0) return { head: content, dim: "" };
  if (strategy === "character") {
    if (overlap >= content.length) return { head: "", dim: content };
    return { head: content.slice(0, content.length - overlap), dim: content.slice(content.length - overlap) };
  }
  const tokens = content.match(/\S+\s*/g) ?? [];
  const n = Math.min(overlap, tokens.length);
  const dimTokens = tokens.slice(tokens.length - n);
  const headTokens = tokens.slice(0, tokens.length - n);
  return { head: headTokens.join(""), dim: dimTokens.join("") };
}

export const SAMPLE_DOCUMENT = `Vector databases power retrieval-augmented generation (RAG) pipelines by storing
embeddings of source documents and finding the most similar vectors to a query.

Chunking is the first and most important step in building a reliable RAG system.
A chunk is a contiguous slice of a source document, usually between 100 and 1000
characters. Smaller chunks give more precise retrieval but less context for the
language model. Larger chunks preserve more context but risk diluting relevance.

Two knobs control most chunking strategies: chunk size and overlap. Overlap
repeats a small portion of the previous chunk at the start of the next chunk,
which keeps sentences and ideas that straddle a boundary from being split
apart. A common rule of thumb is to use an overlap of 10-20% of the chunk size.

Different strategies operate on different units. Character chunking slices by
raw character count, which is simple but can split words mid-syllable. Word
chunking slices by whole words, producing cleaner text at the cost of slight
variability in character length. Sentence chunking respects grammatical
boundaries, making the chunks the most readable for downstream language models.

For long-form documents, consider hierarchical chunking: embed both small
chunks and the larger sections they belong to, then retrieve at the chunk
level and rerank using the section-level vectors. This balances precision with
enough surrounding context for the generator to cite correctly.`;

export const DEFAULT_OPTIONS: ChunkOptions = {
  size: 300,
  overlap: 50,
  strategy: "character",
};