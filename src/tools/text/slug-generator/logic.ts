export type SlugSeparator = "hyphen" | "underscore" | "none";

export interface SlugOptions {
  separator: SlugSeparator;
  lowercase: boolean;
  transliterate: boolean;
  keepNumbers: boolean;
}

function transliterate(text: string): string {
  const decomposed = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return decomposed
    .replace(/ß/g, "ss")
    .replace(/ẞ/g, "SS")
    .replace(/ø/g, "o")
    .replace(/Ø/g, "O")
    .replace(/æ/g, "ae")
    .replace(/Æ/g, "AE")
    .replace(/œ/g, "oe")
    .replace(/Œ/g, "OE")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/ł/g, "l")
    .replace(/Ł/g, "L")
    .replace(/þ/g, "th")
    .replace(/Þ/g, "Th")
    .replace(/ð/g, "d")
    .replace(/Ð/g, "D");
}

export function slugify(input: string, opts: SlugOptions): string {
  let text = input.trim();

  if (opts.transliterate) {
    text = transliterate(text);
  }
  if (opts.lowercase) {
    text = text.toLowerCase();
  }
  if (!opts.keepNumbers) {
    text = text.replace(/[0-9]/g, "");
  }

  if (opts.separator === "none") {
    return text.replace(/[^a-z0-9]+/gi, "");
  }

  const sep = opts.separator === "hyphen" ? "-" : "_";
  const cleaned = text
    .replace(/[^a-z0-9]+/gi, sep)
    .replace(new RegExp(`${sep}{2,}`, "g"), sep);
  return cleaned.replace(new RegExp(`^${sep}+|${sep}+$`, "g"), "");
}