import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, RadioGroup, CodeOutput, Pane } from "../../../components/shared/kit";
import { encodeHtmlEntities, decodeHtmlEntities } from "./logic";

export default function HtmlEntityEncoderTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState('<script>alert("xss") & 5 > 3</script>');

  const output = useMemo(
    () => (mode === "encode" ? encodeHtmlEntities(input) : decodeHtmlEntities(input)),
    [mode, input]
  );

  return (
    <ToolLayout
      toolId="html-entity-encoder"
      title="HTML Entity Encoder"
      description="Convert dangerous characters into safe HTML entities (&lt;, &gt;, &amp;), or decode entities back into plain text."
      category="encoder"
      onReset={() => setInput("")}
      onLoadExample={() => setInput('<a href="https://example.com?a=1&b=2">Click & go</a>')}
    >
      <div className="space-y-4">
        <Pane title="Mode">
          <RadioGroup
            name="html-mode"
            value={mode}
            onChange={(v) => setMode(v as "encode" | "decode")}
            options={[
              { value: "encode", label: "Encode to Entities" },
              { value: "decode", label: "Decode Entities" },
            ]}
          />
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
              {mode === "encode" ? "Plain Text" : "HTML Entities"}
            </label>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={12}
              placeholder={
                mode === "encode" ? "Paste text with <, >, &, quotes..." : "Paste entities like &lt;div&gt;..."
              }
            />
          </div>

          <CodeOutput
            value={output}
            filename={mode === "encode" ? "encoded.html" : "decoded.txt"}
            label={mode === "encode" ? "Encoded Entities" : "Decoded Text"}
            emptyPlaceholder="Enter input above to see the result."
          />
        </div>
      </div>
    </ToolLayout>
  );
}