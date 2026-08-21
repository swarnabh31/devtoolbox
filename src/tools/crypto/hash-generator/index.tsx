import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { CopyButton } from "../../../components/shared/CopyButton";
import { generateHashes } from "./logic";

export default function HashGeneratorTool() {
  const [text, setText] = useState("DevToolbox");

  const hashes = generateHashes(text);

  const hashList = [
    { label: "SHA-256", value: hashes.sha256 },
    { label: "SHA-512", value: hashes.sha512 },
    { label: "MD5", value: hashes.md5 },
    { label: "SHA-1", value: hashes.sha1 },
    { label: "SHA-384", value: hashes.sha384 },
  ];

  return (
    <ToolLayout
      toolId="hash-generator"
      title="Hash Generator (SHA-256, SHA-512, MD5)"
      description="Calculate cryptographic hash digests across SHA-256, SHA-512, MD5, SHA-1, and SHA-384 algorithms."
      category="crypto"
      onReset={() => setText("")}
      onLoadExample={() => setText("Hello World!")}
    >
      <div className="space-y-6">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-2">
            Input String
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste input string to hash..."
            rows={4}
            className="w-full p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-neutral-900 dark:text-white"
          />
        </div>

        <div className="space-y-4">
          {hashList.map(({ label, value }) => (
            <div
              key={label}
              className="p-4 bg-neutral-100 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 rounded-2xl space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  {label}
                </span>
                <CopyButton value={value} />
              </div>
              <p className="font-mono text-xs text-neutral-900 dark:text-neutral-100 break-all bg-white dark:bg-neutral-950 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800">
                {value || <span className="text-neutral-400 italic">Enter input above</span>}
              </p>
            </div>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
}
