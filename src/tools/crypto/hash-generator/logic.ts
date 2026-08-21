import CryptoJS from "crypto-js";

export interface HashResult {
  md5: string;
  sha1: string;
  sha256: string;
  sha512: string;
  sha384: string;
}

export function generateHashes(text: string): HashResult {
  if (!text) {
    return { md5: "", sha1: "", sha256: "", sha512: "", sha384: "" };
  }
  return {
    md5: CryptoJS.MD5(text).toString(),
    sha1: CryptoJS.SHA1(text).toString(),
    sha256: CryptoJS.SHA256(text).toString(),
    sha512: CryptoJS.SHA512(text).toString(),
    sha384: CryptoJS.SHA384(text).toString(),
  };
}
