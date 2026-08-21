import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, SliderInput, StatCard, Pane } from "../../../components/shared/kit";
import { estimateReadTime } from "./logic";

const SAMPLE = `Artificial intelligence is transforming how developers build software. Large language models can draft code, explain complex concepts, and accelerate debugging workflows.

Reading speed varies by reader. The average adult reads about 200 to 250 words per minute for comfortable comprehension, while skimming can double that pace. Screen readers and accessibility tools often use custom speeds.

Remember that dense technical material usually takes longer than fiction. Breaking a long article into short paragraphs makes it easier to scan.`;

export default function ReadTimeEstimatorTool() {
  const [input, setInput] = useState(SAMPLE);
  const [wpm, setWpm] = useState(220);

  const result = estimateReadTime(input, wpm);
  const minutePart = Math.floor(result.minutes);
  const secondPart = result.minutes > 0 ? Math.round((result.minutes - minutePart) * 60) : result.seconds;

  return (
    <ToolLayout
      toolId="read-time-estimator"
      title="Read Time Estimator"
      description="Calculate estimated reading time based on custom WPM reading speeds."
      category="text"
      onReset={() => setInput("")}
      onLoadExample={() => setInput(SAMPLE)}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
            Input Text
          </label>
          <TextArea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
            placeholder="Paste an article or document to estimate reading time..."
          />
        </div>

        <Pane title="Reading Speed">
          <SliderInput
            label="Words Per Minute"
            value={wpm}
            min={100}
            max={400}
            step={5}
            onChange={setWpm}
            suffix=" wpm"
          />
          <p className="text-[11px] text-neutral-400 mt-2">
            Average adult: ~200–250 wpm. Skimming: ~300–400 wpm.
          </p>
        </Pane>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            label="Minutes"
            value={result.minutes.toLocaleString()}
            accent="text-blue-600 dark:text-blue-400"
          />
          <StatCard
            label="Seconds"
            value={secondPart.toLocaleString()}
            accent="text-emerald-600 dark:text-emerald-400"
          />
          <StatCard label="Words" value={result.words.toLocaleString()} />
          <StatCard label="Characters" value={result.characters.toLocaleString()} accent="text-purple-600 dark:text-purple-400" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="Pages (250 wpp)"
            value={result.pages.toLocaleString()}
            accent="text-amber-600 dark:text-amber-400"
            hint="Based on a standard 250 words per page"
          />
          <StatCard
            label="Time Label"
            value={
              result.minutes >= 60
                ? `${(result.minutes / 60).toFixed(1)} hrs`
                : `${minutePart}m ${secondPart}s`
            }
            accent="text-cyan-600 dark:text-cyan-400"
            hint="Human-friendly reading time"
          />
        </div>
      </div>
    </ToolLayout>
  );
}