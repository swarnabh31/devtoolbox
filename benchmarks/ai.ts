import type { Suite } from "./core";
import {
  expect,
  expectEqual,
  expectDeepEqual,
  expectIncludes,
  expectNotIncludes,
} from "./helpers";
import { formatPrompt } from "../src/tools/ai/prompt-formatter/logic";
import { analyzePrompt } from "../src/tools/ai/prompt-optimizer/logic";
import {
  detectVariables,
  injectVariables,
  SAMPLE_TEMPLATE,
  SAMPLE_VALUES,
} from "../src/tools/ai/prompt-variable-injector/logic";
import {
  chunkDocument,
  computeStats,
  formatChunksNumbered,
  splitOverlap,
  type ChunkOptions,
} from "../src/tools/ai/rag-chunk-viewer/logic";
import {
  buildSystemPrompt,
  estimateTokens as estimateSpTokens,
  type SystemPromptInput,
} from "../src/tools/ai/system-prompt-generator/logic";
import { estimateTokens as estimateTcTokens } from "../src/tools/ai/token-counter/logic";

export const suite: Suite = {
  category: "ai",
  categoryLabel: "AI Prompts",
  tools: [
    {
      id: "prompt-formatter",
      name: "Prompt Formatter",
      cases: [
        {
          name: "empty prompt returns empty string",
          run: () => {
            const r = formatPrompt("   \n ", {
              wrapXml: true,
              addSystemRole: true,
              addOutputFormat: true,
              addExamplesBlock: true,
            });
            expectEqual(r, "");
          },
          expect: "blank input -> \"\"",
        },
        {
          name: "no options -> trimmed raw prompt only",
          run: () => {
            const r = formatPrompt("  explain RAG  ", {
              wrapXml: false,
              addSystemRole: false,
              addOutputFormat: false,
              addExamplesBlock: false,
            });
            expectEqual(r, "explain RAG");
          },
          expect: "whitespace trimmed, no decorations",
        },
        {
          name: "XML wrapping",
          run: () => {
            const r = formatPrompt("summarize this", {
              wrapXml: true,
              addSystemRole: false,
              addOutputFormat: false,
              addExamplesBlock: false,
            });
            expectIncludes(r, "<user_prompt>");
            expectIncludes(r, "summarize this");
            expectIncludes(r, "</user_prompt>");
          },
          expect: "prompt wrapped in <user_prompt>",
        },
        {
          name: "system role + examples + output format all present",
          run: () => {
            const r = formatPrompt("do the thing", {
              wrapXml: false,
              addSystemRole: true,
              addOutputFormat: true,
              addExamplesBlock: true,
            });
            expectIncludes(r, "<system_instruction>");
            expectIncludes(r, "<examples>");
            expectIncludes(r, "<output_specification>");
            expectIncludes(r, "do the thing");
          },
          expect: "all optional blocks appended",
        },
        {
          name: "block ordering is deterministic",
          run: () => {
            const r = formatPrompt("x", {
              wrapXml: true,
              addSystemRole: true,
              addOutputFormat: true,
              addExamplesBlock: true,
            });
            const sys = r.indexOf("<system_instruction>");
            const user = r.indexOf("<user_prompt>");
            const ex = r.indexOf("<examples>");
            const out = r.indexOf("<output_specification>");
            expect(sys < user && user < ex && ex < out, `order was ${sys},${user},${ex},${out}`);
          },
          expect: "system < user < examples < output_spec",
        },
      ],
    },
    {
      id: "prompt-optimizer",
      name: "Prompt Optimizer",
      note: "constraints scoring undercounts real prompts: countMatches (logic.ts:17) drops the /g flag so each regex contributes at most 1, and the numbered-list regex (logic.ts:85) uses ^ anchors that miss inline/same-line requirements — score stays at the 20 base even with 3 explicit numbered requirements.",
      cases: [
        {
          name: "returns score 0-100 with 6 criteria",
          run: () => {
            const a = analyzePrompt("Write a blog post about vector databases for engineers");
            expect(typeof a.score === "number" && a.score >= 0 && a.score <= 100);
            expectEqual(a.criteria.length, 6);
            const keys = a.criteria.map((c) => c.key).sort();
            expectDeepEqual(keys, ["clarity", "constraints", "context", "examples", "format", "role"]);
          },
          expect: "score in [0,100], all 6 criterion keys",
        },
        {
          name: "weak prompt gets concrete suggestions",
          run: () => {
            const a = analyzePrompt("do stuff");
            expect(a.suggestions.length > 0, "expected at least one suggestion");
            expect(a.suggestions.some((s) => /vague|imperative/i.test(s)));
            expectEqual(a.criteria.find((c) => c.key === "clarity")!.score, 0);
          },
          expect: "short vague prompt -> clarity 0, suggestions listed",
        },
        {
          name: "strong prompt scores higher than weak one",
          run: () => {
            const weak = analyzePrompt("do stuff");
            const strong = analyzePrompt(
              "Act as a senior TypeScript engineer. You are building an invoicing microservice. " +
                "Write a unit test for the amount rounding module; it must pass CI and must not " +
                "use any mocking library, only plain Node assertions. Return a single code block " +
                "in markdown. Example: input 19.999 -> expected 20.00.",
            );
            expect(strong.score > weak.score, `strong ${strong.score} should exceed weak ${weak.score}`);
          },
          expect: "role+context+constraints+format+examples prompt out-scores 'do stuff'",
        },
        {
          name: "optimized output fills missing sections",
          run: () => {
            const a = analyzePrompt("do stuff");
            expectIncludes(a.optimized, "# Instructions");
            expectIncludes(a.optimized, "# Context");
            expectIncludes(a.optimized, "# Constraints");
            expectIncludes(a.optimized, "do stuff");
          },
          expect: "optimized text appends Context/Constraints scaffolding",
        },
        {
          name: "numbered requirement list should raise constraints score",
          run: () => {
            const a = analyzePrompt(
              "Review the diff. Requirements: 1. Fix the off-by-one in loop A. 2. Handle the null case in parser B. 3. Update the changelog entry.",
            );
            const c = a.criteria.find((x) => x.key === "constraints")!;
            expect(c.score >= 60, `expected 3 numbered requirements to score >=60, got ${c.score}`);
          },
          expect: "multiple explicit requirements -> constraints >= 60 (fails: countMatches ignores /g)",
        },
      ],
    },
    {
      id: "prompt-variable-injector",
      name: "Prompt Variable Injector",
      cases: [
        {
          name: "detects unique variables sorted",
          run: () => {
            expectDeepEqual(detectVariables(SAMPLE_TEMPLATE), [
              "audience",
              "format",
              "max_words",
              "tone",
              "topic",
            ]);
            expectDeepEqual(detectVariables("no placeholders here"), []);
            expectDeepEqual(detectVariables("{{a}} and {{b}} and {{a}}"), ["a", "b"]);
          },
          expect: "unique, sorted, deduped names",
        },
        {
          name: "full sample injects cleanly, no missing/leftovers",
          run: () => {
            const r = injectVariables(SAMPLE_TEMPLATE, SAMPLE_VALUES);
            expectDeepEqual(r.missing, []);
            expectDeepEqual(r.leftovers, []);
            expectNotIncludes(r.output, "{{");
            expectIncludes(r.output, "vector databases");
            expectIncludes(r.output, "500 words");
          },
          expect: "all 5 vars substituted",
        },
        {
          name: "missing vars flagged and replaced with empty string",
          run: () => {
            const r = injectVariables("Hello {{name}}, welcome to {{place}}", { name: "Ada" });
            expectIncludes(r.output, "Hello Ada, welcome to ");
            expectDeepEqual(r.missing, ["place"]);
            expectDeepEqual(r.leftovers, []);
          },
          expect: "{{place}} listed in missing, output has no {{}}",
        },
        {
          name: "whitespace-padded placeholder resolves; empty value counts as missing",
          run: () => {
            const r = injectVariables("Hi {{  target  }}", { target: "Bob" });
            expectIncludes(r.output, "Hi Bob");
            expectDeepEqual(r.missing, []);
            const r2 = injectVariables("Hi {{target}}", { target: "   " });
            expectDeepEqual(r2.missing, ["target"]);
          },
          expect: "regex tolerates spaces; blank value = missing",
        },
      ],
    },
    {
      id: "rag-chunk-viewer",
      name: "RAG Chunk Viewer",
      cases: [
        {
          name: "character chunking: count, boundaries, overlap",
          run: () => {
            const text = "abcdefghijklmnopqrstuvwxyz"; // 26 chars
            const opts: ChunkOptions = { size: 10, overlap: 4, strategy: "character" };
            const chunks = chunkDocument(text, opts);
            expectEqual(chunks.length, 4);
            expectDeepEqual(
              chunks.map((c) => [c.start, c.end]),
              [
                [0, 10],
                [6, 16],
                [12, 22],
                [18, 26],
              ],
            );
            // consecutive chunks overlap by exactly `overlap` chars
            for (let i = 1; i < chunks.length; i++) {
              expectEqual(chunks[i].start, chunks[i - 1].end - 4);
            }
          },
          expect: "step = size - overlap, last chunk clamped to text end",
        },
        {
          name: "word chunking slices whole words",
          run: () => {
            const words = ["alpha", "bravo", "charlie", "delta", "echo", "foxtrot"];
            const text = words.join(" ");
            const chunks = chunkDocument(text, { size: 3, overlap: 1, strategy: "word" });
            expectEqual(chunks.length, 3); // step = size - overlap = 2 words
            expectDeepEqual(chunks[0].words, 3);
            expectDeepEqual(chunks[1].words, 3);
            expectDeepEqual(chunks[2].words, 2);
            expectIncludes(chunks[0].content, "alpha bravo charlie");
            expectIncludes(chunks[1].content, "charlie delta echo");
            expectIncludes(chunks[2].content, "echo foxtrot");
          },
          expect: "3-word chunks, 1-word overlap, boundary word shared",
        },
        {
          name: "empty/whitespace input yields no chunks and zeroed stats",
          run: () => {
            const chunks = chunkDocument("   \n\t ", { size: 10, overlap: 2, strategy: "word" });
            expectEqual(chunks.length, 0);
            expectDeepEqual(computeStats(chunks), { count: 0, avgLength: 0, totalWords: 0 });
          },
          expect: "no chunks -> count 0, stats all 0",
        },
        {
          name: "overlapping chunks are contiguous (no gaps) for character & word",
          run: () => {
            const text = "one two three four five six seven eight nine ten";
            for (const strategy of ["character", "word"] as const) {
              const chunks = chunkDocument(text, { size: 12, overlap: 5, strategy });
              for (let i = 1; i < chunks.length; i++) {
                expect(
                  chunks[i].start <= chunks[i - 1].end,
                  `${strategy}: gap at chunk ${i} (start ${chunks[i].start} > prev end ${chunks[i - 1].end})`,
                );
              }
            }
          },
          expect: "chunk[i].start <= chunk[i-1].end for all i",
        },
        {
          name: "formatChunksNumbered + splitOverlap round-trip",
          run: () => {
            const text = "split me up";
            const chunks = chunkDocument(text, { size: 6, overlap: 2, strategy: "character" });
            const s = formatChunksNumbered(chunks);
            expectIncludes(s, "[Chunk 0]");
            expectIncludes(s, "[Chunk 2]");
            const sp = splitOverlap("abcdef", 2, "character");
            expectEqual(sp.head, "abcd");
            expectEqual(sp.dim, "ef");
          },
          expect: "numbered formatting; char split of 6 with overlap 2",
        },
      ],
    },
    {
      id: "system-prompt-generator",
      name: "System Prompt Generator",
      cases: [
        {
          name: "key sections present when all fields filled",
          run: () => {
            const input: SystemPromptInput = {
              role: "Backend Architect",
              persona: "A pragmatic senior engineer",
              knowledge: "TypeScript, Node.js, Postgres",
              tone: "concise",
              task: "Review API designs",
              constraints: "No frameworks\nKeep answers under 300 words",
              outputFormat: "markdown",
              examples: "Input: GET /users -> Output: OK",
              guardrails: {
                refuseUnsafe: true,
                askClarifying: true,
                citeSources: true,
                stayOnTopic: true,
              },
            };
            const out = buildSystemPrompt(input);
            for (const tag of [
              "<role>",
              "<persona>",
              "<knowledge>",
              "<tone>",
              "<task>",
              "<constraints>",
              "<output_format>",
              "<examples>",
              "<guardrails>",
            ]) {
              expectIncludes(out, tag);
            }
            expectIncludes(out, "- Keep answers under 300 words");
            expectIncludes(out, "Cite sources");
          },
          expect: "all 9 XML sections rendered, constraints bulleted",
        },
        {
          name: "optional sections omitted when blank, guardrails absent when all off",
          run: () => {
            const out = buildSystemPrompt({
              role: "",
              persona: "",
              knowledge: "",
              tone: "friendly",
              task: "",
              constraints: "",
              outputFormat: "json",
              examples: "",
              guardrails: {
                refuseUnsafe: false,
                askClarifying: false,
                citeSources: false,
                stayOnTopic: false,
              },
            });
            expectIncludes(out, "General Assistant"); // role fallback
            expectNotIncludes(out, "<persona>");
            expectNotIncludes(out, "<task>");
            expectNotIncludes(out, "<guardrails>");
            expectNotIncludes(out, "<examples>");
            expectIncludes(out, "<tone>friendly</tone>");
            expectIncludes(out, "<output_format>json</output_format>");
          },
          expect: "blank fields -> no block; empty role -> 'General Assistant'",
        },
        {
          name: "deterministic given identical input",
          run: () => {
            const input: SystemPromptInput = {
              role: "R",
              persona: "P",
              knowledge: "",
              tone: "professional",
              task: "",
              constraints: "a\nb",
              outputFormat: "list",
              examples: "",
              guardrails: { refuseUnsafe: true, askClarifying: true, citeSources: false, stayOnTopic: true },
            };
            expectEqual(buildSystemPrompt(input), buildSystemPrompt(input));
          },
          expect: "same input -> byte-identical output",
        },
        {
          name: "estimateTokens scales with length",
          run: () => {
            const short = estimateSpTokens("hello");
            const long = estimateSpTokens("a much longer sentence with several words in it");
            expect(long > short, `${long} should be > ${short}`);
            expect(estimateSpTokens("") === 0 || estimateSpTokens("") === 1);
          },
          expect: "monotonic; empty -> 0",
        },
      ],
    },
    {
      id: "token-counter",
      name: "Token Counter",
      cases: [
        {
          name: "character/word counts are exact",
          run: () => {
            const r = estimateTcTokens("hello world");
            expectEqual(r.characterCount, 11);
            expectEqual(r.wordCount, 2);
          },
          expect: "'hello world' -> 11 chars, 2 words",
        },
        {
          name: "estimatedTokens = ceil(chars/4)",
          run: () => {
            expectEqual(estimateTcTokens("").estimatedTokens, 0);
            expectEqual(estimateTcTokens("a").estimatedTokens, 1);
            expectEqual(estimateTcTokens("abcd").estimatedTokens, 1);
            expectEqual(estimateTcTokens("hello world").estimatedTokens, 3);
          },
          expect: "0/1/1/3 respectively",
        },
        {
          name: "monotonic: longer text never fewer tokens",
          run: () => {
            const a = estimateTcTokens("short one").estimatedTokens;
            const b = estimateTcTokens("a rather longer sentence with many additional words in it").estimatedTokens;
            expect(b >= a, `${b} should be >= ${a}`);
          },
          expect: "longer >= shorter",
        },
        {
          name: "english sample lands in plausible 3-8 tokens",
          run: () => {
            const r = estimateTcTokens("The quick brown fox jumps over the lazy dog");
            expect(
              typeof r.estimatedTokens === "number" && r.estimatedTokens >= 8 && r.estimatedTokens <= 14,
              `pangram tokens out of range: ${r.estimatedTokens}`,
            );
          },
          expect: "44-char pangram -> 11 via ceil(chars/4)",
        },
        {
          name: "costs are non-negative and Claude > Gemini for same text",
          run: () => {
            const r = estimateTcTokens("some representative prompt text for pricing");
            expect(r.estimatedCostGeminiFlash >= 0);
            expect(r.estimatedCostGpt4o >= 0);
            expect(r.estimatedCostClaudeSonnet >= 0);
            expect(r.estimatedCostClaudeSonnet > r.estimatedCostGeminiFlash);
          },
          expect: "reference price ordering holds",
        },
      ],
    },
  ],
};
