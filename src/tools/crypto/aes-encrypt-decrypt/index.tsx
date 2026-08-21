import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextArea,
  TextInput,
  RadioGroup,
  PrimaryButton,
  Pane,
  Field,
  CodeOutput,
} from "../../../components/shared/kit";
import { Lock, Unlock } from "lucide-react";
import { processAes } from "./logic";
import type { AesMode } from "./logic";

export default function AesEncryptDecryptTool() {
  const [mode, setMode] = useState<AesMode>("encrypt");
  const [content, setContent] = useState("The quick brown fox jumps over the lazy dog.");
  const [passphrase, setPassphrase] = useState("devtoolbox-passphrase");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleRun = () => {
    const result = processAes(mode, content, passphrase);
    if (result.ok) {
      setOutput(result.value);
      setError(null);
    } else {
      setOutput("");
      setError(result.error ?? "Operation failed.");
    }
  };

  return (
    <ToolLayout
      toolId="aes-encrypt-decrypt"
      title="AES Text Encryption & Decryption"
      description="Encrypt and decrypt plain text messages using AES-256 and secret passphrases."
      category="crypto"
      onReset={() => {
        setContent("");
        setPassphrase("");
        setOutput("");
        setError(null);
      }}
      onLoadExample={() => {
        setMode("encrypt");
        setContent("The quick brown fox jumps over the lazy dog.");
        setPassphrase("devtoolbox-passphrase");
        setOutput("");
        setError(null);
      }}
    >
      <div className="space-y-4">
        <Pane title="Operation Mode">
          <RadioGroup
            name="aes-mode"
            value={mode}
            onChange={(v) => {
              setMode(v as AesMode);
              setOutput("");
              setError(null);
            }}
            options={[
              { value: "encrypt", label: "Encrypt" },
              { value: "decrypt", label: "Decrypt" },
            ]}
          />
          <p className="mt-3 text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
            {mode === "encrypt"
              ? "Plain text is encrypted with your passphrase into a Base64 AES-256 ciphertext."
              : "Paste AES-256 ciphertext produced by this tool (or crypto-js compatible) and provide the same passphrase."}
          </p>
        </Pane>

        <Pane title={mode === "encrypt" ? "Plain Text" : "Ciphertext"}>
          <TextArea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            placeholder={
              mode === "encrypt"
                ? "Message to encrypt..."
                : "Paste the Base64 ciphertext to decrypt..."
            }
          />
        </Pane>

        <Pane title="Passphrase">
          <Field label="Secret Passphrase">
            <TextInput
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Passphrase used to derive the AES key"
            />
          </Field>
          <div className="pt-3">
            <PrimaryButton onClick={handleRun} disabled={!content || !passphrase}>
              {mode === "encrypt" ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              {mode === "encrypt" ? "Encrypt" : "Decrypt"}
            </PrimaryButton>
          </div>
        </Pane>

        {error && (
          <p className="text-[11px] font-mono text-red-500">{error}</p>
        )}

        <CodeOutput
          value={output}
          filename={mode === "encrypt" ? "aes-encrypted.txt" : "aes-decrypted.txt"}
          label={mode === "encrypt" ? "Encrypted Ciphertext" : "Decrypted Plain Text"}
          emptyPlaceholder={
            mode === "encrypt"
              ? "Enter a message and passphrase, then press Encrypt."
              : "Enter ciphertext and passphrase, then press Decrypt."
          }
        />

        <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
          Note: Uses AES-256-CBC via crypto-js with passphrase-based key derivation. Everything runs
          locally in your browser — nothing is sent to a server.
        </p>
      </div>
    </ToolLayout>
  );
}