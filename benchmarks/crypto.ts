import type { Suite } from "./core";
import {
  expect,
  expectEqual,
  expectDeepEqual,
  expectIncludes,
  expectNotIncludes,
  expectMatches,
  expectType,
} from "./helpers";

import { processAes } from "../src/tools/crypto/aes-encrypt-decrypt/logic";
import { generateHashes } from "../src/tools/crypto/hash-generator/logic";
import { generateHmac } from "../src/tools/crypto/hmac-generator/logic";
import { decodeJwt } from "../src/tools/crypto/jwt-decoder/logic";
import {
  generatePassword,
  estimateEntropy,
} from "../src/tools/crypto/password-generator/logic";
import { analyzePassword } from "../src/tools/crypto/password-strength-checker/logic";

const ABC_HASHES = generateHashes("abc");

export const suite: Suite = {
  category: "crypto",
  categoryLabel: "Crypto",
  tools: [
    {
      id: "aes-encrypt-decrypt",
      name: "AES Encrypt/Decrypt",
      cases: [
        {
          name: "round-trip: decrypt(encrypt(plain)) === plain",
          expect: "encrypt then decrypt returns the original",
          run: () => {
            const plain = "The quick brown fox jumps over the lazy dog";
            const enc = processAes("encrypt", plain, "s3cret-passphrase");
            expect(enc.ok, `encrypt failed: ${enc.error}`);
            expectType<string>(enc.value, "string");
            const dec = processAes("decrypt", enc.value, "s3cret-passphrase");
            expect(dec.ok, `decrypt failed: ${dec.error}`);
            expectEqual(dec.value, plain);
          },
        },
        {
          name: "ciphertext differs per call AND never equals plaintext",
          expect: "IV/salt-based encryption is non-deterministic and opaque",
          run: () => {
            const plain = "sensitive payload #42";
            const a = processAes("encrypt", plain, "keyA").value;
            const b = processAes("encrypt", plain, "keyA").value;
            expectNotIncludes(a, plain);
            expectNotIncludes(b, plain);
            expect(a !== b, "two encryptions of the same input produced identical ciphertext");
          },
        },
        {
          name: "wrong passphrase -> ok:false + error",
          expect: "decrypting with the wrong key reports failure",
          run: () => {
            const plain = "top secret";
            const enc = processAes("encrypt", plain, "correct-horse");
            const dec = processAes("decrypt", enc.value, "wrong-passphrase");
            expect(dec.ok === false, "expected ok:false for wrong passphrase");
            expect(dec.error, "expected an error message on decrypt failure");
          },
        },
        {
          name: "empty content or passphrase -> ok:true, empty value",
          expect: "empty inputs short-circuit to empty output",
          run: () => {
            expectDeepEqual(processAes("encrypt", "", "k"), { ok: true, value: "" });
            expectDeepEqual(processAes("decrypt", "ciphertext", ""), { ok: true, value: "" });
          },
        },
        {
          name: "decrypting garbage -> ok:false",
          expect: "corrupted / non-ciphertext data is rejected",
          run: () => {
            const dec = processAes("decrypt", "this-is-not-valid-ciphertext", "any-key");
            expect(dec.ok === false, "expected ok:false for garbage input");
          },
        },
        {
          name: "unicode round-trip",
          expect: "multi-byte characters survive encrypt/decrypt",
          run: () => {
            const plain = "héllo wörld — ünïcode ✓ 日本語";
            const enc = processAes("encrypt", plain, "k");
            const dec = processAes("decrypt", enc.value, "k");
            expect(dec.ok, `decrypt failed: ${dec.error}`);
            expectEqual(dec.value, plain);
          },
        },
      ],
    },
    {
      id: "hash-generator",
      name: "Hash Generator",
      cases: [
        {
          name: 'known vector: SHA-256("abc")',
          expect: "SHA-256 known-answer",
          run: () => {
            expectEqual(
              ABC_HASHES.sha256,
              "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
            );
          },
        },
        {
          name: 'known vector: MD5("abc") + SHA-1("abc")',
          expect: "MD5/SHA-1 known-answer",
          run: () => {
            expectEqual(ABC_HASHES.md5, "900150983cd24fb0d6963f7d28e17f72");
            expectEqual(ABC_HASHES.sha1, "a9993e364706816aba3e25717850c26c9cd0d89d");
          },
        },
        {
          name: 'known vector: SHA-384 + SHA-512("abc")',
          expect: "SHA-384/SHA-512 known-answer",
          run: () => {
            expectEqual(
              ABC_HASHES.sha384,
              "cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7",
            );
            expectEqual(
              ABC_HASHES.sha512,
              "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f",
            );
          },
        },
        {
          name: "all digests are lowercase hex of correct length",
          expect: "hex output, standard digest lengths",
          run: () => {
            expectMatches(ABC_HASHES.md5, /^[0-9a-f]{32}$/);
            expectMatches(ABC_HASHES.sha1, /^[0-9a-f]{40}$/);
            expectMatches(ABC_HASHES.sha256, /^[0-9a-f]{64}$/);
            expectMatches(ABC_HASHES.sha384, /^[0-9a-f]{96}$/);
            expectMatches(ABC_HASHES.sha512, /^[0-9a-f]{128}$/);
          },
        },
        {
          name: "distinct algorithms differ for the same input",
          expect: "each algorithm yields a unique digest",
          run: () => {
            const vals = [
              ABC_HASHES.md5,
              ABC_HASHES.sha1,
              ABC_HASHES.sha256,
              ABC_HASHES.sha384,
              ABC_HASHES.sha512,
            ];
            expect(new Set(vals).size === vals.length, "hash outputs should be unique per algorithm");
          },
        },
        {
          name: "empty input -> all empty strings",
          expect: "no input, no output",
          run: () => {
            const res = generateHashes("");
            expectEqual(res.md5, "");
            expectEqual(res.sha1, "");
            expectEqual(res.sha256, "");
            expectEqual(res.sha384, "");
            expectEqual(res.sha512, "");
          },
        },
      ],
    },
    {
      id: "hmac-generator",
      name: "HMAC Generator",
      cases: [
        {
          name: 'known vector: HMAC-SHA256(key,"key", fox) hex',
          expect: "HMAC-SHA256 known-answer (hex)",
          run: () => {
            expectEqual(
              generateHmac("The quick brown fox jumps over the lazy dog", "key", "SHA-256", "hex"),
              "f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8",
            );
          },
        },
        {
          name: 'HMAC-SHA256 base64 encoding variant',
          expect: "same digest, base64-encoded",
          run: () => {
            expectEqual(
              generateHmac("The quick brown fox jumps over the lazy dog", "key", "SHA-256", "base64"),
              "97yD9DBThCSxMpjmqm+xQ+9NWaFJRhdZl0edvC0aPNg=",
            );
          },
        },
        {
          name: 'known vector: HMAC-SHA1 + HMAC-SHA512(hex)',
          expect: "other algorithms known-answer",
          run: () => {
            const msg = "The quick brown fox jumps over the lazy dog";
            expectEqual(generateHmac(msg, "key", "SHA-1", "hex"), "de7c9b85b8b78aa6bc8a7a36f70a90701c9db4d9");
            expectEqual(
              generateHmac(msg, "key", "SHA-512", "hex"),
              "b42af09057bac1e2d41708e48a902e09b5ff7f12ab428a4fe86653c73dd248fb82f948a549f7b791a5b41915ee4d1ec3935357e4e2317250d0372afa2ebeeb3a",
            );
          },
        },
        {
          name: "key and message are not interchangeable",
          expect: "swapping key/message changes the digest",
          run: () => {
            const base = generateHmac("The quick brown fox jumps over the lazy dog", "key", "SHA-256", "hex");
            const swapped = generateHmac("key", "The quick brown fox jumps over the lazy dog", "SHA-256", "hex");
            expect(swapped !== base, "swapped key/message should produce a different HMAC");
            expectNotIncludes(swapped.slice(0, 8), base.slice(0, 8));
          },
        },
        {
          name: "empty message or key -> empty string",
          expect: "guard clause for blank inputs",
          run: () => {
            expectEqual(generateHmac("", "key", "SHA-256", "hex"), "");
            expectEqual(generateHmac("msg", "", "SHA-256", "hex"), "");
          },
        },
      ],
    },
    {
      id: "jwt-decoder",
      name: "JWT Decoder",
      cases: [
        {
          name: "decode valid header + payload, extract alg/claims",
          expect: "header alg parsed, claims keyed correctly",
          run: () => {
            const b64 = (o: Record<string, unknown>) => btoa(JSON.stringify(o));
            const header = { alg: "HS256", typ: "JWT" };
            const payload = { sub: "12345", name: "Ada Lovelace", roles: ["admin", "dev"] };
            const token = `${b64(header)}.${b64(payload)}.sig`;
            const res = decodeJwt(token);
            expect(res.ok, `decode failed: ${res.error}`);
            expectEqual(res.algorithm, "HS256");
            expectEqual(res.type, "JWT");
            expect(res.signaturePresent, "expected signaturePresent true");
            const claims = Object.fromEntries(res.claims.map((c) => [c.key, c.value]));
            expectEqual(claims.sub, "12345");
            expectEqual(claims.name, "Ada Lovelace");
            expectEqual(claims.roles, '["admin","dev"]');
          },
        },
        {
          name: "expired 'exp' claim humanized, signaturePresent false when empty",
          expect: "numeric exp produces humanized text",
          run: () => {
            const past = Math.floor(Date.now() / 1000) - 86400 * 7; // 7 days ago
            const b64 = (o: Record<string, unknown>) => btoa(JSON.stringify(o));
            const token = `${b64({ alg: "none" })}.${b64({ sub: "x", exp: past })}.`;
            const res = decodeJwt(token);
            expect(res.ok, `decode failed: ${res.error}`);
            expect(res.signaturePresent === false, "empty signature segment -> signaturePresent false");
            const exp = res.claims.find((c) => c.key === "exp");
            expect(exp, "expected an exp claim");
            expect(exp!.humanized, "expected humanized text on exp claim");
            expectIncludes(exp!.humanized, "ago");
          },
        },
        {
          name: "malformed (2 segments) -> ok:false",
          expect: "wrong segment count rejected",
          run: () => {
            const res = decodeJwt("header-only.payload-only");
            expect(res.ok === false, "expected ok:false for 2-segment token");
            expectType(res, "object");
            expect(res.claims.length === 0, "expected no claims on failure");
          },
        },
        {
          name: "invalid base64 header -> ok:false",
          expect: "undecodable header rejected",
          run: () => {
            const res = decodeJwt("!!!notb64!!!.eyJhIjoxfQ.sigsig");
            expect(res.ok === false, "expected ok:false for invalid base64 header");
          },
        },
        {
          name: "empty token -> ok:true, no claims, no signature",
          expect: "blank input short-circuits to empty result",
          run: () => {
            expectDeepEqual(decodeJwt("   "), { ok: true, claims: [], signaturePresent: false });
          },
        },
      ],
    },
    {
      id: "password-generator",
      name: "Password Generator",
      cases: [
        {
          name: "requested length honored",
          expect: "output length matches opts.length",
          run: () => {
            const pw = generatePassword({
              length: 24,
              uppercase: true,
              lowercase: true,
              numbers: true,
              symbols: true,
              excludeAmbiguous: false,
            });
            expectEqual(pw.length, 24);
          },
        },
        {
          name: "character-class restriction obeyed (upper-only)",
          expect: "only requested classes appear",
          run: () => {
            const pw = generatePassword({
              length: 20,
              uppercase: true,
              lowercase: false,
              numbers: false,
              symbols: false,
              excludeAmbiguous: false,
            });
            expectMatches(pw, /^[A-Z]+$/);
          },
        },
        {
          name: "character-class restriction obeyed (digits only)",
          expect: "digit pool yields digits only",
          run: () => {
            const pw = generatePassword({
              length: 20,
              uppercase: false,
              lowercase: false,
              numbers: true,
              symbols: false,
              excludeAmbiguous: false,
            });
            expectMatches(pw, /^[0-9]+$/);
          },
        },
        {
          name: "symbols-only pool yields symbols, no alphanumerics",
          expect: "symbol pool excludes letters/digits",
          run: () => {
            const pw = generatePassword({
              length: 16,
              uppercase: false,
              lowercase: false,
              numbers: false,
              symbols: true,
              excludeAmbiguous: false,
            });
            expect(pw.length === 16, "length mismatch");
            expectNotIncludes(pw, "a");
            expectNotIncludes(pw, "A");
            expectNotIncludes(pw, "0");
          },
        },
        {
          name: "no whitespace, two generations differ",
          expect: "no whitespace; random output non-repeating",
          run: () => {
            const opts = {
              length: 18,
              uppercase: true,
              lowercase: true,
              numbers: true,
              symbols: true,
              excludeAmbiguous: false,
            };
            const a = generatePassword(opts);
            const b = generatePassword(opts);
            expectMatches(a, /^\S+$/);
            expect(a !== b, "two generations should differ");
          },
        },
        {
          name: "excludeAmbiguous strips the ambiguous set",
          expect: "Il1O0o characters excluded when flagged",
          run: () => {
            const pw = generatePassword({
              length: 120,
              uppercase: true,
              lowercase: true,
              numbers: true,
              symbols: false,
              excludeAmbiguous: true,
            });
            for (const ch of "Il1O0o") expectNotIncludes(pw, ch);
          },
        },
        {
          name: "all classes off -> empty string",
          expect: "no pool, no password",
          run: () => {
            expectEqual(
              generatePassword({
                length: 10,
                uppercase: false,
                lowercase: false,
                numbers: false,
                symbols: false,
                excludeAmbiguous: false,
              }),
              "",
            );
          },
        },
        {
          name: "estimateEntropy: pool, bits, grade",
          expect: "entropy estimate scales with pool + length",
          run: () => {
            const lower = estimateEntropy("abcdefgh"); // 8 lowercase
            expectEqual(lower.bits, Math.round(8 * Math.log2(26)));
            expectEqual(lower.grade, "Weak");
            const strong = estimateEntropy("Aa1!Bb2@Cc3#Dd4$");
            expectType(strong.bits, "number");
            expect(strong.bits > lower.bits, "mixed-class password should have more entropy");
          },
        },
      ],
    },
    {
      id: "password-strength-checker",
      name: "Password Strength Checker",
      cases: [
        {
          name: 'common password "password" -> flagged, very low score',
          expect: "dictionary password flagged, score capped",
          run: () => {
            const res = analyzePassword("password");
            expect(res.commonPassword, "expected commonPassword true");
            expect(res.score <= 5, `score ${res.score} should be capped low`);
            expectEqual(res.grade, "Very Weak");
            const common = res.checks.find((c) => c.id === "common");
            expect(common && common.met === false, "common check should not be met");
          },
        },
        {
          name: "strong mixed 16-char password -> high score / Strong",
          expect: "high-entropy multi-class score ~100",
          run: () => {
            const res = analyzePassword("MyS3cure!Pass#2026");
            expectEqual(res.charClasses, 4);
            expect(res.score >= 80, `score ${res.score} expected >= 80`);
            expectEqual(res.grade, "Strong");
            expect(res.commonPassword === false, "should not be a common password");
          },
        },
        {
          name: "empty password -> length 0, score 0, em-dash grade",
          expect: "blank input handled",
          run: () => {
            const res = analyzePassword("");
            expectEqual(res.length, 0);
            expectEqual(res.score, 0);
            expectEqual(res.grade, "—");
          },
        },
        {
          name: 'sequential "123456" triggers the pattern check',
          expect: "obvious sequence detected",
          run: () => {
            const res = analyzePassword("123456");
            const pattern = res.checks.find((c) => c.id === "pattern");
            expect(pattern, "expected a pattern check");
            expect(pattern!.met === false, "pattern check should NOT be met for 123456");
          },
        },
        {
          name: "score is monotonic: stronger beats weaker",
          expect: "ordering of results is sane",
          run: () => {
            const weak = analyzePassword("abc");
            const mid = analyzePassword("Abc1234!");
            const strong = analyzePassword("Tr0ub4dor&Wh1teKn1ght");
            expect(
              strong.score > weak.score,
              `strong ${strong.score} should exceed weak ${weak.score}`,
            );
            expect(
              strong.score >= mid.score,
              `strong ${strong.score} should be >= mid ${mid.score}`,
            );
          },
        },
        {
          name: "crackTimes + tips are always populated",
          expect: "output shape is complete",
          run: () => {
            const res = analyzePassword("S0me!Pass99");
            expectType(res.crackTimes, "object");
            expectType(res.crackTimes.md5, "string");
            expectType(res.crackTimes.bcrypt, "string");
            expect(Array.isArray(res.tips) && res.tips.length >= 1, "expected at least one tip");
            expect(Array.isArray(res.checks) && res.checks.length >= 8, "expected >=8 checks");
          },
        },
      ],
    },
  ],
};
