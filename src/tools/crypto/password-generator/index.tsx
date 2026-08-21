import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  SliderInput,
  CheckInput,
  Pane,
  CodeOutput,
  StatCard,
  PrimaryButton,
} from "../../../components/shared/kit";
import { RefreshCw } from "lucide-react";
import { generatePassword, estimateEntropy, PasswordOptions } from "./logic";

export default function PasswordGeneratorTool() {
  const [opts, setOpts] = useState<PasswordOptions>({
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: true,
  });
  const [password, setPassword] = useState(() => generatePassword(opts));

  const entropy = estimateEntropy(password);
  const gradeColor =
    entropy.grade === "Excellent"
      ? "text-emerald-600 dark:text-emerald-400"
      : entropy.grade === "Strong"
      ? "text-green-600 dark:text-green-400"
      : entropy.grade === "Good"
      ? "text-blue-600 dark:text-blue-400"
      : "text-amber-600 dark:text-amber-400";

  const regenerate = () => setPassword(generatePassword(opts));

  return (
    <ToolLayout
      toolId="password-generator"
      title="Secure Password Generator"
      description="Generate cryptographically secure passwords with custom character sets, length, and an entropy strength indicator."
      category="crypto"
      onReset={() => {
        setOpts({ length: 20, uppercase: true, lowercase: true, numbers: true, symbols: true, excludeAmbiguous: true });
        regenerate();
      }}
      onLoadExample={() => {
        setOpts({ length: 16, uppercase: true, lowercase: true, numbers: true, symbols: false, excludeAmbiguous: true });
        regenerate();
      }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Length" value={opts.length} />
          <StatCard label="Entropy" value={`${entropy.bits} bits`} accent={gradeColor} />
          <StatCard label="Strength" value={entropy.grade} accent={gradeColor} />
          <StatCard label="Pools" value={[opts.uppercase && "A", opts.lowercase && "a", opts.numbers && "1", opts.symbols && "#"].filter(Boolean).length} />
        </div>

        <Pane title="Options">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <SliderInput
              label="Password Length"
              value={opts.length}
              min={4}
              max={64}
              onChange={(length) => setOpts((o) => ({ ...o, length }))}
              suffix=" chars"
            />
            <div className="grid grid-cols-2 gap-3 sm:pl-4">
              <CheckInput label="Uppercase (A-Z)" checked={opts.uppercase} onChange={(v) => setOpts((o) => ({ ...o, uppercase: v }))} />
              <CheckInput label="Lowercase (a-z)" checked={opts.lowercase} onChange={(v) => setOpts((o) => ({ ...o, lowercase: v }))} />
              <CheckInput label="Numbers (0-9)" checked={opts.numbers} onChange={(v) => setOpts((o) => ({ ...o, numbers: v }))} />
              <CheckInput label="Symbols (!@#)" checked={opts.symbols} onChange={(v) => setOpts((o) => ({ ...o, symbols: v }))} />
            </div>
          </div>
          <div className="pt-3">
            <CheckInput
              label="Exclude ambiguous characters (I, l, 1, O, 0)"
              checked={opts.excludeAmbiguous}
              onChange={(v) => setOpts((o) => ({ ...o, excludeAmbiguous: v }))}
            />
          </div>
          <div className="pt-4">
            <PrimaryButton onClick={regenerate}>
              <RefreshCw className="w-3.5 h-3.5" />
              Regenerate
            </PrimaryButton>
          </div>
        </Pane>

        <CodeOutput value={password} filename="password.txt" label="Generated Password" />
      </div>
    </ToolLayout>
  );
}