import React, { useState } from "react";
import { ToolLayout } from "../../../components/shared/ToolLayout";
import { FileDropzone } from "../../../components/shared/FileDropzone";
import {
  Pane,
  CheckInput,
  SecondaryButton,
  StatCard,
} from "../../../components/shared/kit";
import { Download, FileSearch, MapPin, Loader2 } from "lucide-react";
import { parseExif } from "./logic";
import type { ExifField, ExifParseResult } from "./logic";
import { downloadFile } from "../../../utils/download";

export default function ExifMetadataViewerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ExifParseResult | null>(null);
  const [showRaw, setShowRaw] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSelect = async (f: File) => {
    setFile(f);
    setError("");
    setResult(null);
    setBusy(true);
    try {
      const res = await parseExif(f);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not parse EXIF data.");
    } finally {
      setBusy(false);
    }
  };

  const handleClear = () => {
    setFile(null);
    setResult(null);
    setError("");
  };

  const handleDownloadJson = () => {
    if (!result) return;
    const json = JSON.stringify(
      {
        file: file?.name,
        hasExif: result.hasExif,
        fields: result.fields,
        gps: result.gps ?? null,
      },
      null,
      2
    );
    downloadFile(json, "exif-data.json", "application/json");
  };

  return (
    <ToolLayout
      toolId="exif-metadata-viewer"
      title="EXIF Metadata Viewer"
      description="Inspect photo EXIF data: camera model, GPS coordinates, ISO, aperture, and more — parsed entirely in the browser."
      category="image"
      onReset={handleClear}
      onLoadExample={() => {}}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Pane title="Image" className="lg:col-span-1">
          <FileDropzone
            onFileSelect={handleSelect}
            accept="image/jpeg"
            label="Click or drag & drop a photo"
            sublabel="JPEG images carry EXIF metadata"
            currentFile={file}
            onClear={handleClear}
          />
          {busy && (
            <p className="flex items-center gap-2 text-xs text-neutral-500 mt-3">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Parsing metadata…
            </p>
          )}
          {error && <p className="text-[11px] font-mono text-red-500 mt-3">{error}</p>}
        </Pane>

        <Pane title="Metadata" className="lg:col-span-2">
          {result ? (
            result.fields.length > 0 ? (
              <div className="space-y-4">
                {result.gps && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                        GPS Location
                      </p>
                      <p className="text-emerald-700 dark:text-emerald-300 font-mono mt-1">
                        {result.gps.displayLat} · {result.gps.displayLon}
                      </p>
                      <p className="text-emerald-700 dark:text-emerald-300 font-mono">
                        {result.gps.lat.toFixed(6)}, {result.gps.lon.toFixed(6)}
                      </p>
                    </div>
                  </div>
                )}

                <div className="overflow-hidden border border-neutral-200 dark:border-neutral-800 rounded-xl">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400">
                        <th className="text-left font-semibold px-3 py-2">Tag</th>
                        <th className="text-left font-semibold px-3 py-2">Field</th>
                        <th className="text-left font-semibold px-3 py-2">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.fields.map((f: ExifField, i: number) => (
                        <tr
                          key={`${f.tag}-${i}`}
                          className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900"
                        >
                          <td className="px-3 py-2 font-mono text-neutral-400">{f.tag}</td>
                          <td className="px-3 py-2 font-medium text-neutral-700 dark:text-neutral-300">
                            {f.name}
                          </td>
                          <td className="px-3 py-2 font-mono text-neutral-800 dark:text-neutral-100 break-all">
                            {f.value || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <SecondaryButton onClick={handleDownloadJson}>
                    <Download className="w-3.5 h-3.5" />
                    Download JSON
                  </SecondaryButton>
                  <StatCard label="Fields" value={result.fields.length} accent="text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 py-8 text-center">
                <FileSearch className="w-8 h-8 text-neutral-400" />
                <p className="text-xs text-neutral-500">
                  No EXIF data found in this image.
                </p>
              </div>
            )
          ) : (
            <p className="text-xs text-neutral-500">
              Upload a JPEG photo to view its embedded EXIF metadata.
            </p>
          )}
        </Pane>
      </div>

      {result && result.rawHex && (
        <Pane
          title="Raw EXIF Bytes"
          className="mt-4"
          actions={
            <CheckInput
              label="Show raw hex dump"
              checked={showRaw}
              onChange={setShowRaw}
            />
          }
        >
          {showRaw ? (
            <pre className="w-full p-4 bg-neutral-900 text-emerald-400 border border-neutral-800 rounded-2xl font-mono text-[10px] overflow-x-auto max-h-[320px]">
              {result.rawHex}
            </pre>
          ) : (
            <p className="text-xs text-neutral-500">
              Toggle the switch to view the first 512 bytes of the image as raw hex.
            </p>
          )}
        </Pane>
      )}
    </ToolLayout>
  );
}