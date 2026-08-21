import type { Suite } from "./core";
import { expect, expectEqual, expectMatches } from "./helpers";
import { generateUuids } from "../src/tools/uuid/uuid-generator/logic";
import { validateGuid, validateBulkGuids } from "../src/tools/uuid/guid-validator/logic";
import { generateNanoids, ALPHABETS } from "../src/tools/uuid/nanoid-generator/logic";
import { generateUlids } from "../src/tools/uuid/ulid-generator/logic";

const V4_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ULID_RE = /^[0-9a-hjkmnp-tv-z]{26}$/i;

export const suite: Suite = {
  category: "uuid",
  categoryLabel: "UUID & IDs",
  tools: [
    {
      id: "uuid-generator",
      name: "UUID Generator",
      cases: [
        {
          name: "v4 UUID matches standard format",
          run: () => {
            const [id] = generateUuids(1);
            expectMatches(id, V4_RE);
          },
          expect: "generates a lowercase hyphenated v4 UUID",
        },
        {
          name: "two generations differ",
          run: () => {
            const a = generateUuids(1)[0];
            const b = generateUuids(1)[0];
            expect(a !== b, `expected distinct UUIDs, got ${a} twice`);
          },
          expect: "successive calls yield different UUIDs",
        },
        {
          name: "hyphens: false produces 32 hex chars",
          run: () => {
            const [id] = generateUuids(1, false, false);
            expectEqual(id.length, 32, "expected 32 chars without hyphens");
            expectMatches(
              id,
              /^[0-9a-f]{8}[0-9a-f]{4}4[0-9a-f]{3}[89ab][0-9a-f]{3}[0-9a-f]{12}$/i,
            );
          },
          expect: "supports hyphen-less output",
        },
        {
          name: "uppercase: true produces uppercase UUID",
          run: () => {
            const [id] = generateUuids(1, true, true);
            expectEqual(id, id.toUpperCase(), "expected uppercase UUID");
            expectMatches(id, V4_RE);
          },
          expect: "supports uppercase output",
        },
        {
          name: "count: 5 yields 5 unique UUIDs",
          run: () => {
            const all = generateUuids(5);
            expectEqual(all.length, 5, "expected 5 UUIDs");
            for (const id of all) expectMatches(id, V4_RE);
            expectEqual(new Set(all).size, 5, "expected all UUIDs unique");
          },
          expect: "batch generation returns N unique UUIDs",
        },
      ],
    },
    {
      id: "guid-validator",
      name: "GUID Validator",
      cases: [
        {
          name: "valid v4 GUID accepted with breakdown",
          run: () => {
            const res = validateGuid("123e4567-e89b-4cf2-9c88-7dad944c4d4c");
            expect(res.valid, `expected valid, got reasons: ${res.reasons.join("; ")}`);
            expectEqual(res.version, "v4 (random)", "expected version labeled v4");
            expect(res.breakdown !== null, "expected a segment breakdown");
          },
          expect: "valid v4 GUID -> valid:true with breakdown",
        },
        {
          name: "nil UUID accepted",
          run: () => {
            const res = validateGuid("00000000-0000-0000-0000-000000000000");
            expect(res.valid, "expected nil UUID to be valid");
            expectEqual(res.version, "nil", "expected nil version label");
          },
          expect: "nil UUID -> valid:true",
        },
        {
          name: "garbage string rejected",
          run: () => {
            for (const bad of ["not-a-guid", "12345", "", "hello-world-1234-5678-9abc-def0-1234567890ab"]) {
              const res = validateGuid(bad);
              expect(
                res.valid === false,
                `expected "${bad}" to be rejected, but it was accepted`,
              );
            }
          },
          expect: "non-GUID strings -> valid:false",
        },
        {
          name: "wrong-length segment rejected",
          run: () => {
            const tooShort = validateGuid("123e456-e89b-4cf2-9c88-7dad944c4d4c");
            expect(tooShort.valid === false, "expected 7-char first segment to be rejected");
            const tooLong = validateGuid(
              "123e45678-e89b-4cf2-9c88-7dad944c4d4c",
            );
            expect(tooLong.valid === false, "expected 9-char first segment to be rejected");
          },
          expect: "deviations from 8-4-4-4-12 -> valid:false",
        },
        {
          name: "bad version nibble rejected",
          run: () => {
            for (const v of ["0", "6", "9"]) {
              const gid = `123e4567-e89b-${v}cf2-9c88-7dad944c4d4c`;
              const res = validateGuid(gid);
              expect(
                res.valid === false,
                `expected version nibble "${v}" (${gid}) to be rejected`,
              );
            }
          },
          expect: "version nibble outside 1-5 (or nil) -> valid:false",
        },
        {
          name: "bad variant nibble rejected; bulk counts correct",
          run: () => {
            const res = validateGuid("123e4567-e89b-4cf2-cc88-7dad944c4d4c");
            expect(
              res.valid === false,
              "expected variant nibble 'c' (Microsoft) to be rejected per RFC 4122",
            );
            const bulk = validateBulkGuids(
              ["123e4567-e89b-4cf2-9c88-7dad944c4d4c", "garbage", "123e4567-e89b-9cf2-9c88-7dad944c4d4c"].join("\n"),
            );
            expectEqual(bulk.items.length, 3, "expected 3 bulk items");
            expectEqual(bulk.validCount, 1, "expected exactly 1 valid in bulk input");
            expectEqual(bulk.invalidCount, 2, "expected 2 invalid in bulk input");
          },
          expect: "variant must be 8-b; bulk mode counts valid/invalid",
        },
      ],
    },
    {
      id: "nanoid-generator",
      name: "NanoID Generator",
      cases: [
        {
          name: "default-style length 21 honored",
          run: () => {
            const all = generateNanoids({
              count: 3,
              length: 21,
              alphabet: "urlSafe",
              customAlphabet: "",
              uppercase: false,
            });
            expectEqual(all.length, 3, "expected 3 NanoIDs");
            for (const id of all) expectEqual(id.length, 21, "expected length 21");
          },
          expect: "length option is honored",
        },
        {
          name: "custom lengths (8 and 100) honored",
          run: () => {
            for (const len of [8, 100, 1]) {
              const [id] = generateNanoids({
                count: 1,
                length: len,
                alphabet: "urlSafe",
                customAlphabet: "",
                uppercase: false,
              });
              expectEqual(id.length, len, `expected length ${len}`);
            }
          },
          expect: "arbitrary lengths honored",
        },
        {
          name: "urlSafe alphabet only",
          run: () => {
            const all = generateNanoids({
              count: 5,
              length: 32,
              alphabet: "urlSafe",
              customAlphabet: "",
              uppercase: false,
            });
            const set = new Set(ALPHABETS.urlSafe);
            for (const id of all) {
              for (const ch of id) {
                expect(set.has(ch), `unexpected char "${ch}" outside urlSafe alphabet`);
              }
            }
          },
          expect: "output restricted to selected alphabet",
        },
        {
          name: "hex + numeric alphabets restricted correctly",
          run: () => {
            const hex = generateNanoids({
              count: 2,
              length: 16,
              alphabet: "hex",
              customAlphabet: "",
              uppercase: false,
            });
            for (const id of hex) expectMatches(id, /^[0-9a-f]{16}$/);
            const num = generateNanoids({
              count: 2,
              length: 12,
              alphabet: "numeric",
              customAlphabet: "",
              uppercase: false,
            });
            for (const id of num) expectMatches(id, /^[0-9]{12}$/);
          },
          expect: "hex and numeric alphabets produce only their chars",
        },
        {
          name: "uppercase option and distinctness",
          run: () => {
            const upper = generateNanoids({
              count: 2,
              length: 12,
              alphabet: "urlSafe",
              customAlphabet: "",
              uppercase: true,
            });
            for (const id of upper) expectEqual(id, id.toUpperCase());
            expect(
              upper[0] !== upper[1],
              `expected distinct NanoIDs, got ${upper[0]} twice`,
            );
          },
          expect: "uppercase honored; successive calls differ",
        },
      ],
    },
    {
      id: "ulid-generator",
      name: "ULID Generator",
      cases: [
        {
          name: "Crockford base32 format, length 26",
          run: () => {
            const all = generateUlids({ count: 5, uppercase: false, monotonic: false });
            expectEqual(all.length, 5, "expected 5 ULIDs");
            for (const id of all) {
              expectEqual(id.length, 26, "expected length 26");
              expectMatches(id, ULID_RE);
              expect(id !== id.toUpperCase(), "expected lowercase by default");
            }
          },
          expect: "26 chars from Crockford base32 (no I,L,O,U), lowercase default",
        },
        {
          name: "uppercase option",
          run: () => {
            const [id] = generateUlids({ count: 1, uppercase: true, monotonic: false });
            expectMatches(id, ULID_RE);
            expectEqual(id, id.toUpperCase(), "expected uppercase ULID");
          },
          expect: "supports uppercase output",
        },
        {
          name: "two generations differ",
          run: () => {
            const a = generateUlids({ count: 1, uppercase: false, monotonic: false })[0];
            const b = generateUlids({ count: 1, uppercase: false, monotonic: false })[0];
            expect(a !== b, `expected distinct ULIDs, got ${a} twice`);
          },
          expect: "successive calls yield different ULIDs",
        },
        {
          name: "monotonic mode: consecutive ULIDs sort ascending",
          run: () => {
            const [a, b, c] = generateUlids({
              count: 3,
              uppercase: false,
              monotonic: true,
            });
            expect(a < b, `expected monotonic order, got a=${a} b=${b}`);
            expect(b < c, `expected monotonic order, got b=${b} c=${c}`);
          },
          expect:
            "monotonic=true guarantees ascending order for consecutive calls",
        },
      ],
    },
  ],
};
