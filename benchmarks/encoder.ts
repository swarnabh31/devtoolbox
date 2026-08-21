import type { Suite } from "./core";
import {
  expect,
  expectEqual,
  expectDeepEqual,
  expectIncludes,
  expectNoThrow,
  expectThrows,
} from "./helpers";

import { encodeBase64, decodeBase64 } from "../src/tools/encoder/base64-encoder/logic";
import { textToBinary, binaryToText } from "../src/tools/encoder/binary-converter/logic";
import { compressText, decompressText } from "../src/tools/encoder/gzip-compressor/logic";
import { textToHex, hexToText } from "../src/tools/encoder/hex-converter/logic";
import { encodeHtmlEntities, decodeHtmlEntities } from "../src/tools/encoder/html-entity-encoder/logic";
import { morseEncode, morseDecode } from "../src/tools/encoder/morse-code/logic";
import { caesarShift } from "../src/tools/encoder/rot13-cipher/logic";
import { inspectUnicode } from "../src/tools/encoder/unicode-inspector/logic";
import { urlEncode, urlDecode } from "../src/tools/encoder/url-encoder/logic";

export const suite: Suite = {
  category: "encoder",
  categoryLabel: "Encoders",
  tools: [
    {
      id: "base64-encoder",
      cases: [
        {
          name: 'encode "hello" -> "aGVsbG8="',
          run: () => expectEqual(encodeBase64("hello"), "aGVsbG8="),
        },
        {
          name: 'decode "aGVsbG8=" -> "hello"',
          run: () => expectEqual(decodeBase64("aGVsbG8="), "hello"),
        },
        {
          name: "round-trip unicode \"héllo\" matches Node Buffer decode",
          run: () => {
            const encoded = encodeBase64("héllo");
            expect(encoded !== "Error: Encoding failed", "encoding failed");
            const nodeDecoded = Buffer.from(encoded, "base64").toString("utf-8");
            expectEqual(nodeDecoded, "héllo", "Node Buffer decode disagrees");
            expectEqual(decodeBase64(encoded), "héllo", "tool decode disagrees");
          },
        },
        {
          name: "decode invalid base64 returns error message",
          run: () => {
            const out = decodeBase64("!!!not-base64!!!");
            expectIncludes(out, "Error");
          },
        },
        {
          name: "empty string encode/decode",
          run: () => {
            expectEqual(encodeBase64(""), "");
            expectEqual(decodeBase64(""), "");
          },
        },
      ],
    },
    {
      id: "binary-converter",
      name: "Binary Converter",
      note: "Tool is text<->binary (per-char 8-bit), not decimal/hex/octal arithmetic as sometimes described.",
      cases: [
        {
          name: 'textToBinary("255") -> per-char 8-bit groups',
          run: () => {
            const r = textToBinary("255");
            expect(r.success, r.error);
            expectEqual(r.output, "00110010 00110101 00110101");
          },
        },
        {
          name: "binaryToText round-trips text",
          run: () => {
            const enc = textToBinary("255");
            const dec = binaryToText(enc.output);
            expect(dec.success, dec.error);
            expectEqual(dec.output, "255");
          },
        },
        {
          name: "spaces/underscores in binary input tolerated",
          run: () => {
            const dec = binaryToText("00110010_00110101 00110101");
            expect(dec.success, dec.error);
            expectEqual(dec.output, "255");
          },
        },
        {
          name: "non-binary characters rejected",
          run: () => {
            const r = binaryToText("10203");
            expect(r.success === false);
            expect(r.error, "expected error message");
          },
        },
        {
          name: "length not a multiple of 8 rejected",
          run: () => {
            const r = binaryToText("101");
            expect(r.success === false);
          },
        },
        {
          name: "empty input rejected",
          run: () => {
            const r = binaryToText("  ");
            expect(r.success === false);
          },
        },
      ],
    },
    {
      id: "gzip-compressor",
      note: "Uses browser globals btoa/atob (available in Node >= 16); output is base64 of pako gzip/deflate.",
      cases: [
        {
          name: "gzip compress then decompress round-trip",
          run: () => {
            const original = "The quick brown fox jumps over the lazy dog. 0123456789.";
            const c = compressText(original, "gzip");
            expect(c.success, c.error);
            const d = decompressText(c.output, "gzip");
            expect(d.success, d.error);
            expectEqual(d.output, original);
          },
        },
        {
          name: "deflate compress then decompress round-trip",
          run: () => {
            const original = "hello deflate";
            const c = compressText(original, "deflate");
            expect(c.success, c.error);
            const d = decompressText(c.output, "deflate");
            expect(d.success, d.error);
            expectEqual(d.output, original);
          },
        },
        {
          name: "compressed output is valid base64 with gzip magic 0x1f 0x8b",
          run: () => {
            const c = compressText("some repeated repeated repeated text to compress", "gzip");
            expect(c.success, c.error);
            const bytes = Buffer.from(c.output, "base64");
            expectEqual(bytes[0], 0x1f, "gzip magic byte 1");
            expectEqual(bytes[1], 0x8b, "gzip magic byte 2");
          },
        },
        {
          name: "compressible text: output bytes < input bytes, counts accurate",
          run: () => {
            const s = "aaaa1111bbb2222ccc3333ddd4444".repeat(4);
            const c = compressText(s, "gzip");
            expect(c.success, c.error);
            expectEqual(c.inputBytes, new TextEncoder().encode(s).length);
            expect(c.outputBytes !== 0);
            expect(c.outputBytes < c.inputBytes, `expected smaller output, got ${c.outputBytes} >= ${c.inputBytes}`);
          },
        },
        {
          name: "empty input -> failure with error",
          run: () => {
            const c = compressText("", "gzip");
            expect(c.success === false);
            expectIncludes(c.error ?? "", "empty");
            const d = decompressText("", "gzip");
            expect(d.success === false);
          },
        },
        {
          name: "decompressing garbage fails gracefully",
          run: () => {
            const d = decompressText(Buffer.from("not-gzip").toString("base64"), "gzip");
            expect(d.success === false);
            expect(d.error, "expected error message");
          },
        },
      ],
    },
    {
      id: "hex-converter",
      cases: [
        {
          name: 'textToHex("A") -> "41"',
          run: () => {
            const r = textToHex("A");
            expect(r.success, r.error);
            expectEqual(r.output, "41");
          },
        },
        {
          name: 'textToHex("AB") -> "41 42"',
          run: () => {
            const r = textToHex("AB");
            expect(r.success, r.error);
            expectEqual(r.output, "41 42");
          },
        },
        {
          name: 'unicode "é" (U+00E9) -> UTF-8 bytes C3 A9',
          run: () => {
            const r = textToHex("é");
            expect(r.success, r.error);
            expectEqual(r.output, "C3 A9");
          },
        },
        {
          name: "hexToText round-trips ASCII",
          run: () => {
            const enc = textToHex("Hello");
            const dec = hexToText(enc.output);
            expect(dec.success, dec.error);
            expectEqual(dec.output, "Hello");
          },
        },
        {
          name: "hexToText decodes unicode bytes C3A9 -> é",
          run: () => {
            const dec = hexToText("C3 A9");
            expect(dec.success, dec.error);
            expectEqual(dec.output, "é");
          },
        },
        {
          name: "odd-length hex rejected",
          run: () => {
            const r = hexToText("ABC");
            expect(r.success === false);
          },
        },
        {
          name: "no hex digits rejected",
          run: () => {
            const r = hexToText("zzz");
            expect(r.success === false);
          },
        },
      ],
    },
    {
      id: "html-entity-encoder",
      cases: [
        {
          name: 'encode "a & b < c > \\"d\\"" -> named entities',
          run: () => {
            expectEqual(
              encodeHtmlEntities('a & b < c > "d"'),
              "a &amp; b &lt; c &gt; &quot;d&quot;",
            );
          },
        },
        {
          name: "encode single quote -> &#039;",
          run: () => expectEqual(encodeHtmlEntities("it's"), "it&#039;s"),
        },
        {
          name: "decode direction restores original",
          run: () => {
            const src = 'a & b < c > "d"';
            expectEqual(decodeHtmlEntities(encodeHtmlEntities(src)), src);
          },
        },
        {
          name: "no double-encoding on decode",
          run: () => {
            expectEqual(decodeHtmlEntities("&amp;"), "&");
            expectEqual(decodeHtmlEntities("&amp;amp;"), "&amp;");
          },
        },
        {
          name: "plain text passes through unchanged (both directions)",
          run: () => {
            expectEqual(encodeHtmlEntities("hello world 123"), "hello world 123");
            expectEqual(decodeHtmlEntities("hello world 123"), "hello world 123");
          },
        },
        {
          name: "numeric and hex entities decode",
          run: () => {
            expectEqual(decodeHtmlEntities("&#65;&#x41;"), "AA");
            expectEqual(decodeHtmlEntities("&#65; &#x41;"), "A A");
          },
        },
      ],
    },
    {
      id: "morse-code",
      cases: [
        {
          name: 'morseEncode("SOS") -> "... --- ..."',
          run: () => {
            const r = morseEncode("SOS");
            expect(r.success, r.error);
            expectEqual(r.output, "... --- ...");
            expectDeepEqual(r.unknown, []);
          },
        },
        {
          name: "lowercase input encoded case-insensitively",
          run: () => {
            const r = morseEncode("sos");
            expectEqual(r.output, "... --- ...");
          },
        },
        {
          name: "words separated by ' / '",
          run: () => {
            const r = morseEncode("H E");
            expectEqual(r.output, ".... / .");
          },
        },
        {
          name: "digits encode correctly (1900)",
          run: () => {
            const r = morseEncode("1900");
            expectEqual(r.output, ".---- ----. ----- -----");
          },
        },
        {
          name: "morseDecode('... --- ...') -> 'SOS'",
          run: () => {
            const r = morseDecode("... --- ...");
            expect(r.success, r.error);
            expectEqual(r.output, "SOS");
            expectDeepEqual(r.unknown, []);
          },
        },
        {
          name: "unknown code recorded in decode",
          run: () => {
            const r = morseDecode("... --- .---- -.-.-.-.");
            expect(r.unknown.length >= 1, "expected at least one unknown code");
          },
        },
        {
          name: "unknown character recorded in encode",
          run: () => {
            const r = morseEncode("H#E");
            expectIncludes(r.unknown.join(""), "#");
          },
        },
      ],
    },
    {
      id: "rot13-cipher",
      cases: [
        {
          name: 'caesarShift("Abc", 13) -> "Nop"',
          run: () => expectEqual(caesarShift("Abc", 13), "Nop"),
        },
        {
          name: "double-apply rot13 is identity",
          run: () => {
            const s = "The Quick-Brown Fox! 0123";
            expectEqual(caesarShift(caesarShift(s, 13), 13), s);
          },
        },
        {
          name: "non-letters unchanged",
          run: () => expectEqual(caesarShift("a1!b?", 13), "n1!o?"),
        },
        {
          name: "case preserved",
          run: () => expectEqual(caesarShift("Ba", 13), "On"),
        },
        {
          name: "shift 0 returns input unchanged",
          run: () => expectEqual(caesarShift("Hello", 0), "Hello"),
        },
      ],
    },
    {
      id: "unicode-inspector",
      cases: [
        {
          name: '"A" -> U+0041, letter, utf8 ["41"], utf16 ["0041"]',
          run: () => {
            const r = inspectUnicode("A");
            expectEqual(r.chars.length, 1);
            const c = r.chars[0];
            expectEqual(c.codepoint, "U+0041");
            expectEqual(c.decimal, 65);
            expectDeepEqual(c.utf8, ["41"]);
            expectDeepEqual(c.utf16, ["0041"]);
            expectEqual(c.category, "letter");
            expectEqual(r.counts.letter, 1);
          },
        },
        {
          name: '"é" -> U+00E9, utf8 C3 A9',
          run: () => {
            const r = inspectUnicode("é");
            expectEqual(r.chars[0].codepoint, "U+00E9");
            expectEqual(r.chars[0].decimal, 0xe9);
            expectDeepEqual(r.chars[0].utf8, ["C3", "A9"]);
            expectEqual(r.chars[0].category, "letter");
          },
        },
        {
          name: '"😀" surrogate pair -> U+1F600, utf8 F0 9F 98 80, utf16 D83D DE00',
          run: () => {
            const r = inspectUnicode("😀");
            expectEqual(r.chars.length, 1, "emoji must be a single code point");
            const c = r.chars[0];
            expectEqual(c.codepoint, "U+1F600");
            expectEqual(c.decimal, 0x1f600);
            expectDeepEqual(c.utf8, ["F0", "9F", "98", "80"]);
            expectDeepEqual(c.utf16, ["D83D", "DE00"]);
            expectEqual(c.category, "emoji");
          },
        },
        {
          name: "counts aggregate correctly for mixed input",
          run: () => {
            const r = inspectUnicode("A1!$");
            expectEqual(r.counts.letter, 1);
            expectEqual(r.counts.digit, 1);
            expectEqual(r.counts.symbol, 1, "$ should be a symbol");
            expectEqual(r.counts.other, 1, "punctuation ! should be other");
            expectEqual(r.counts.emoji, 0);
          },
        },
        {
          name: "empty input -> zero chars, zero counts",
          run: () => {
            const r = inspectUnicode("");
            expectEqual(r.chars.length, 0);
            expectDeepEqual(r.counts, { letter: 0, digit: 0, symbol: 0, emoji: 0, other: 0 });
          },
        },
      ],
    },
    {
      id: "url-encoder",
      note: "Component mode only (encodeURIComponent); no full-URL mode exposed.",
      cases: [
        {
          name: "spaces -> %20",
          run: () => expectEqual(urlEncode("hello world"), "hello%20world"),
        },
        {
          name: "reserved characters percent-encoded",
          run: () => {
            expectEqual(urlEncode("a&b=c?d#e"), "a%26b%3Dc%3Fd%23e");
          },
        },
        {
          name: 'unicode "héllo" -> "h%C3%A9llo"',
          run: () => expectEqual(urlEncode("héllo"), "h%C3%A9llo"),
        },
        {
          name: "decode direction restores original",
          run: () => {
            expectEqual(urlDecode("hello%20world"), "hello world");
            expectEqual(urlDecode("h%C3%A9llo"), "héllo");
          },
        },
        {
          name: "round-trip mixed content",
          run: () => {
            const s = "café & 100% sure <ok> 😀";
            expectEqual(urlDecode(urlEncode(s)), s);
          },
        },
        {
          name: "malformed percent-decode throws",
          run: () => expectThrows(() => urlDecode("100% sure")),
        },
        {
          name: "unreserved characters pass through",
          run: () => expectNoThrow(() => expectEqual(urlEncode("abcXYZ123"), "abcXYZ123")),
        },
      ],
    },
  ],
};
