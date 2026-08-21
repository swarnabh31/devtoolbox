import CryptoJS from "crypto-js";

export type HmacAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512" | "MD5";
export type HmacEncoding = "hex" | "base64";

const HMAC_FUNCS: Record<
  HmacAlgorithm,
  (message: string, key: string) => CryptoJS.lib.WordArray
> = {
  "SHA-1": CryptoJS.HmacSHA1,
  "SHA-256": CryptoJS.HmacSHA256,
  "SHA-384": CryptoJS.HmacSHA384,
  "SHA-512": CryptoJS.HmacSHA512,
  MD5: CryptoJS.HmacMD5,
};

export function generateHmac(
  message: string,
  secretKey: string,
  algorithm: HmacAlgorithm,
  encoding: HmacEncoding
): string {
  if (!message || !secretKey) return "";
  const digest = HMAC_FUNCS[algorithm](message, secretKey);
  return encoding === "base64"
    ? digest.toString(CryptoJS.enc.Base64)
    : digest.toString(CryptoJS.enc.Hex);
}