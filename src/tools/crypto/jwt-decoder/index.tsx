import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { TextArea, PrimaryButton, Pane, CodeOutput } from "../../../components/shared/kit";
import { CopyButton } from "../../../components/shared/CopyButton";
import { ShieldAlert, Fingerprint } from "lucide-react";
import { decodeJwt } from "./logic";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE3MzU3Mjc2ODgsInJvbGVzIjpbImFkbWluIiwidXNlciJdLCJlbWFpbCI6ImpvaG5AZXhhbXBsZS5jb20iLCJpc3MiOiJkZXZ0b29sYm94LWF1dGgifQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

export default function JwtDecoderTool() {
  const [token, setToken] = useState(SAMPLE_JWT);
  const [result, setResult] = useState(() => decodeJwt(SAMPLE_JWT));

  const handleDecode = () => setResult(decodeJwt(token));

  return (
    <ToolLayout
      toolId="jwt-decoder"
      title="JWT Decoder & Claim Inspector"
      description="Decode JSON Web Tokens (JWT) header, payload, claims, and expiration timestamps."
      category="crypto"
      onReset={() => {
        setToken("");
        setResult({ ok: true, claims: [], signaturePresent: false });
      }}
      onLoadExample={() => {
        setToken(SAMPLE_JWT);
        setResult(decodeJwt(SAMPLE_JWT));
      }}
    >
      <div className="space-y-4">
        <Pane title="JSON Web Token">
          <TextArea
            value={token}
            onChange={(e) => setToken(e.target.value)}
            rows={6}
            placeholder="Paste a JWT (header.payload.signature) here..."
            className="!text-[11px]"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <PrimaryButton onClick={handleDecode} disabled={!token.trim()}>
              <Fingerprint className="w-3.5 h-3.5" />
              Decode Token
            </PrimaryButton>
            {result.signaturePresent && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-amber-600 dark:text-amber-400">
                <ShieldAlert className="w-3.5 h-3.5" />
                Signature present but NOT verified
              </span>
            )}
          </div>
        </Pane>

        {result.error && (
          <p className="text-[11px] font-mono text-red-500">{result.error}</p>
        )}

        {result.ok && result.header && result.payload && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <CodeOutput
                value={result.header}
                filename="jwt-header.json"
                label={`Header (${result.algorithm ?? "unknown alg"})`}
                emptyPlaceholder="No header to display."
              />
              <CodeOutput
                value={result.payload}
                filename="jwt-payload.json"
                label="Payload"
                emptyPlaceholder="No payload to display."
              />
            </div>

            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  Claims ({result.claims.length})
                </h3>
              </div>
              {result.claims.length === 0 ? (
                <p className="p-5 text-xs text-neutral-500">Payload contains no claims.</p>
              ) : (
                <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {result.claims.map((claim) => (
                    <div key={claim.key} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                      <span className="text-xs font-bold font-mono text-blue-600 dark:text-blue-400 w-28 shrink-0">
                        {claim.key}
                      </span>
                      <span className="text-xs font-mono text-neutral-900 dark:text-neutral-100 break-all flex-1">
                        {claim.value}
                      </span>
                      {claim.humanized && (
                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400 sm:w-72 sm:text-right">
                          {claim.humanized}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <div className="flex items-center justify-between">
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 max-w-3xl">
            This tool only decodes — it does not validate the signature. Never trust claims from an
            unverified token in production.
          </p>
          <CopyButton value={result.payload ?? ""} label="Copy Payload" />
        </div>
      </div>
    </ToolLayout>
  );
}