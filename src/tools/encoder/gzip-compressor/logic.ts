import { gzip, deflate, inflate, ungzip } from "pako";

export type CompressionMode = "compress" | "decompress";
export type CompressionAlgorithm = "gzip" | "deflate";

export interface GzipResult {
  success: boolean;
  output: string;
  inputBytes: number;
  outputBytes: number;
  error?: string;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function compressText(input: string, algorithm: CompressionAlgorithm): GzipResult {
  if (!input) return { success: false, output: "", inputBytes: 0, outputBytes: 0, error: "Input is empty" };
  try {
    const data = new TextEncoder().encode(input);
    const compressed = algorithm === "gzip" ? gzip(data) : deflate(data);
    return {
      success: true,
      output: bytesToBase64(compressed),
      inputBytes: data.length,
      outputBytes: compressed.length,
    };
  } catch (e) {
    return {
      success: false,
      output: "",
      inputBytes: 0,
      outputBytes: 0,
      error: e instanceof Error ? e.message : "Compression failed",
    };
  }
}

export function decompressText(input: string, algorithm: CompressionAlgorithm): GzipResult {
  if (!input.trim()) return { success: false, output: "", inputBytes: 0, outputBytes: 0, error: "Input is empty" };
  try {
    const bytes = base64ToBytes(input);
    const raw = algorithm === "gzip" ? ungzip(bytes) : inflate(bytes);
    const output = new TextDecoder("utf-8").decode(raw);
    return { success: true, output, inputBytes: bytes.length, outputBytes: raw.length };
  } catch (e) {
    return {
      success: false,
      output: "",
      inputBytes: 0,
      outputBytes: 0,
      error: e instanceof Error ? e.message : "Invalid compressed data — is the input valid Base64 for this algorithm?",
    };
  }
}