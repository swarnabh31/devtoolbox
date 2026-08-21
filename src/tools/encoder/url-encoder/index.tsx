import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, CodeOutput, RadioGroup, Pane } from "../../../components/shared/kit";
import { urlEncode, urlDecode } from "./logic";

export default function UrlEncoderTool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState(
    "https://example.com/search?q=devtoolbox&lang=en&page=1"
  );

  const output =
    mode === "encode"
      ? urlEncode(input)
      : (() => {
          try {
            return urlDecode(input);
          } catch {
            return "Invalid percent-encoded input — please paste a valid URL string.";
          }
        })();

  return (
    <ToolLayout
      toolId="url-encoder"
      title="URL Encoder & Decoder"
      description="Encode query parameter strings into percent-encoded URI components, or decode percent-encoded paths back into readable text."
      category="encoder"
      onReset={() => setInput("")}
      onLoadExample={() => setInput("https://example.com/search?q=hello world&lang=en")}
    >
      <div className="space-y-4">
        <Pane title="Mode">
          <RadioGroup
            name="url-mode"
            value={mode}
            onChange={(v) => setMode(v as "encode" | "decode")}
            options={[
              { value: "encode", label: "Encode" },
              { value: "decode", label: "Decode" },
            ]}
          />
        </Pane>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                {mode === "encode" ? "URL to Encode" : "Encoded URL"}
              </label>
            </div>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={8}
              placeholder={
                mode === "encode"
                  ? "Paste a URL or query string here..."
                  : "Paste percent-encoded text here..."
              }
            />
          </div>

          <CodeOutput
            value={output}
            filename={mode === "encode" ? "encoded-url.txt" : "decoded-url.txt"}
            label={mode === "encode" ? "Encoded Result" : "Decoded Result"}
          />
        </div>
      </div>
    </ToolLayout>
  );
}