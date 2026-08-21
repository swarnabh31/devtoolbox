import React, { useState, useMemo } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextArea,
  TextInput,
  SelectInput,
  RadioGroup,
  Pane,
  Field,
  CodeOutput,
} from "../../../components/shared/kit";
import { generateHmac } from "./logic";
import type { HmacAlgorithm, HmacEncoding } from "./logic";

export default function HmacGeneratorTool() {
  const [message, setMessage] = useState("Hello DevToolbox!");
  const [secretKey, setSecretKey] = useState("super-secret-key");
  const [algorithm, setAlgorithm] = useState<HmacAlgorithm>("SHA-256");
  const [encoding, setEncoding] = useState<HmacEncoding>("hex");

  const output = useMemo(
    () => generateHmac(message, secretKey, algorithm, encoding),
    [message, secretKey, algorithm, encoding]
  );

  return (
    <ToolLayout
      toolId="hmac-generator"
      title="HMAC Signature Generator"
      description="Calculate Keyed-Hash Message Authentication Code using secret keys."
      category="crypto"
      onReset={() => {
        setMessage("");
        setSecretKey("");
      }}
      onLoadExample={() => {
        setMessage("Hello DevToolbox!");
        setSecretKey("super-secret-key");
      }}
    >
      <div className="space-y-4">
        <Pane title="Inputs">
          <div className="space-y-4">
            <Field label="Message">
              <TextArea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                placeholder="Message to sign..."
              />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Secret Key">
                <TextInput
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  placeholder="Your secret key"
                />
              </Field>
              <Field label="Hash Algorithm">
                <SelectInput
                  value={algorithm}
                  onChange={(v) => setAlgorithm(v as HmacAlgorithm)}
                  options={[
                    { value: "SHA-1", label: "SHA-1" },
                    { value: "SHA-256", label: "SHA-256" },
                    { value: "SHA-384", label: "SHA-384" },
                    { value: "SHA-512", label: "SHA-512" },
                    { value: "MD5", label: "MD5" },
                  ]}
                />
              </Field>
              <Field label="Output Encoding">
                <RadioGroup
                  name="hmac-encoding"
                  value={encoding}
                  onChange={(v) => setEncoding(v as HmacEncoding)}
                  options={[
                    { value: "hex", label: "Hex" },
                    { value: "base64", label: "Base64" },
                  ]}
                />
              </Field>
            </div>
          </div>
        </Pane>

        <CodeOutput
          value={output}
          filename={`hmac-${algorithm.replace("SHA-", "sha").replace("MD5", "md5")}.txt`}
          label={`HMAC ${algorithm} (${encoding})`}
          emptyPlaceholder="Enter a message and secret key to generate an HMAC."
        />
      </div>
    </ToolLayout>
  );
}