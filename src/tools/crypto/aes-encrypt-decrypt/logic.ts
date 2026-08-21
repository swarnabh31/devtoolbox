import CryptoJS from "crypto-js";

export type AesMode = "encrypt" | "decrypt";

export interface AesResult {
  ok: boolean;
  value: string;
  error?: string;
}

export function processAes(mode: AesMode, content: string, passphrase: string): AesResult {
  if (!content || !passphrase) return { ok: true, value: "" };
  try {
    if (mode === "encrypt") {
      return { ok: true, value: CryptoJS.AES.encrypt(content, passphrase).toString() };
    }
    const bytes = CryptoJS.AES.decrypt(content, passphrase);
    const plain = bytes.toString(CryptoJS.enc.Utf8);
    if (!plain) {
      return {
        ok: false,
        value: "",
        error: "Unable to decrypt: wrong passphrase or corrupted data",
      };
    }
    return { ok: true, value: plain };
  } catch {
    return {
      ok: false,
      value: "",
      error: "Unable to decrypt: wrong passphrase or corrupted data",
    };
  }
}