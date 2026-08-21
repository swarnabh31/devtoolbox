import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import {
  TextInput,
  SelectInput,
  Pane,
  CodeOutput,
  PrimaryButton,
  StatCard,
} from "../../../components/shared/kit";
import { ScrollText } from "lucide-react";
import { LICENSES, buildLicense, type LicenseBuildResult } from "./logic";

const CURRENT_YEAR = String(new Date().getFullYear());

export default function LicenseGeneratorTool() {
  const [licenseId, setLicenseId] = useState("MIT");
  const [year, setYear] = useState(CURRENT_YEAR);
  const [fullName, setFullName] = useState("");
  const [result, setResult] = useState<LicenseBuildResult>(() => buildLicense("MIT", CURRENT_YEAR, ""));

  const generate = () => setResult(buildLicense(licenseId, year, fullName));
  const meta = LICENSES.find((l) => l.id === licenseId)!;

  return (
    <ToolLayout
      toolId="license-generator"
      title="License Generator"
      description="Generate MIT, Apache 2.0, GPL-3.0, BSD-3-Clause, and Unlicense texts."
      category="github"
      onReset={() => {
        setLicenseId("MIT");
        setYear(CURRENT_YEAR);
        setFullName("");
        setResult(buildLicense("MIT", CURRENT_YEAR, ""));
      }}
      onLoadExample={() => {
        setLicenseId("MIT");
        setYear(CURRENT_YEAR);
        setFullName("Jane Doe");
        setResult(buildLicense("MIT", CURRENT_YEAR, "Jane Doe"));
      }}
    >
      <div className="space-y-4">
        <Pane title="License Options">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SelectInput
              value={licenseId}
              onChange={setLicenseId}
              options={LICENSES.map((l) => ({ value: l.id, label: l.name }))}
            />
            <TextInput value={year} onChange={(e) => setYear(e.target.value)} placeholder="2026" />
            <TextInput
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full legal name"
            />
          </div>
          <div className="pt-2">
            <PrimaryButton onClick={generate}>
              <ScrollText className="w-3.5 h-3.5" />
              Generate License
            </PrimaryButton>
          </div>
        </Pane>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <StatCard label="Selected License" value={meta.name} accent="text-blue-600 dark:text-blue-400" />
          <StatCard
            label="Output File"
            value={meta.filename}
            accent="text-purple-600 dark:text-purple-400"
          />
        </div>

        <Pane title={`${meta.name} — Summary`}>
          <p className="text-sm text-neutral-700 dark:text-neutral-300">{result.summary}</p>
        </Pane>

        <CodeOutput
          value={result.text}
          filename={meta.filename}
          label={`${meta.name} Text`}
        />
      </div>
    </ToolLayout>
  );
}