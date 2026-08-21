import type { Suite } from "./core";
import {
  expect,
  expectEqual,
  expectDeepEqual,
  expectIncludes,
} from "./helpers";
import { convertHex } from "../src/tools/color/hex-to-rgb/logic";
import { hexToHsl, hslToHex } from "../src/tools/color/hex-to-hsl/logic";
import { evaluateWcag } from "../src/tools/color/contrast-checker/logic";
import {
  colorStateFromHex,
  rgbToCmyk,
  cmykToRgb,
} from "../src/tools/color/color-picker/logic";
import {
  generatePalette,
  type PaletteScheme,
} from "../src/tools/color/palette-generator/logic";
import {
  findNearestTailwind,
  TAILWIND_COLORS,
} from "../src/tools/color/tailwind-color-matcher/logic";

export const suite: Suite = {
  category: "color",
  categoryLabel: "Color",
  tools: [
    {
      id: "hex-to-rgb",
      name: "Hex to RGB",
      cases: [
        {
          name: "pure white -> rgb/rgba/hsl fields",
          run: () => {
            expectDeepEqual(convertHex("#ffffff", 100), {
              valid: true,
              r: 255,
              g: 255,
              b: 255,
              a: 1,
              rgb: "rgb(255, 255, 255)",
              rgba: "rgba(255, 255, 255, 1)",
              hsl: "hsl(0, 0%, 100%)",
              hex: "#FFFFFF",
              hex8: "#FFFFFFFF",
            });
          },
          expect: "#ffffff -> rgb(255,255,255), hsl(0,0%,100%), uppercase hex",
        },
        {
          name: "pure red -> channels + hsl hue 0",
          run: () => {
            const res = convertHex("#ff0000", 100);
            expectEqual(res.r, 255);
            expectEqual(res.g, 0);
            expectEqual(res.b, 0);
            expectIncludes(res.hsl, "100%");
            expectEqualsHex(res.hex, "#FF0000");
          },
          expect: "#ff0000 -> r255 g0 b0, fully-saturated hue channel",
        },
        {
          name: "opacity drives alpha (0.5 -> hex8 ...80)",
          run: () => {
            const res = convertHex("#ffffff", 50);
            expectEqual(res.a, 0.5);
            expectIncludes(res.hex8, "80");
            expectIncludes(res.rgba, "0.5");
          },
          expect: "50% opacity -> a:0.5, hex8 alpha byte 0x80",
        },
        {
          name: "3-digit shorthand expands correctly",
          run: () => {
            const res = convertHex("#f00", 100);
            expectEqual(res.valid, true);
            expectEqual(res.r, 255);
            expectEqual(res.g, 0);
            expectEqual(res.b, 0);
          },
          expect: "#f00 expands to red (255,0,0)",
        },
        {
          name: "invalid hex -> valid:false + error message",
          run: () => {
            const res = convertHex("#f00x", 100);
            expectEqual(res.valid, false);
            expect(res.error !== undefined, "expected an error string");
            expectIncludes(res.error, "Invalid HEX");
          },
          expect: "malformed hex -> valid:false with explanatory error",
        },
      ],
    },
    {
      id: "hex-to-hsl",
      name: "Hex to HSL",
      cases: [
        {
          name: "pure red -> h0 s100 l50",
          run: () => {
            expectDeepEqual(hexToHsl("#ff0000"), { h: 0, s: 100, l: 50 });
          },
          expect: "#ff0000 -> {h:0, s:100, l:50}",
        },
        {
          name: "pure white -> s0 l100",
          run: () => {
            expectDeepEqual(hexToHsl("#ffffff"), { h: 0, s: 0, l: 100 });
          },
          expect: "#ffffff -> {h:0, s:0, l:100}",
        },
        {
          name: "3-digit shorthand parsed",
          run: () => {
            expectDeepEqual(hexToHsl("#f00"), { h: 0, s: 100, l: 50 });
          },
          expect: "#f00 -> same HSL as #ff0000",
        },
        {
          name: "invalid hex -> null (no throw)",
          run: () => {
            expectEqual(hexToHsl("#zzz"), null);
          },
          expect: "malformed hex -> null",
        },
        {
          name: "hslToHex roundtrip is stable",
          run: () => {
            expectEqual(hslToHex({ h: 210, s: 100, l: 50 }), "#0080FF");
            const back = hexToHsl("#0080FF");
            expect(back !== null, "expected back-conversion");
            expectEqual(back!.h, 210);
          },
          expect: "hslToHex/hexToHsl invert each other",
        },
      ],
    },
    {
      id: "contrast-checker",
      name: "WCAG Contrast Checker",
      cases: [
        {
          name: "black on white -> ratio 21, passes all levels",
          run: () => {
            expectDeepEqual(evaluateWcag("#000000", "#ffffff"), {
              ratio: 21,
              aaNormal: true,
              aaLarge: true,
              aaaNormal: true,
              aaaLarge: true,
              rating: "AAA (best)",
            });
          },
          expect: "max contrast 21:1, every WCAG tier passes",
        },
        {
          name: "#767676 on white -> AA normal passes, AAA normal fails",
          run: () => {
            const res = evaluateWcag("#767676", "#ffffff");
            expect(res !== null, "expected an evaluation");
            expect(res!.ratio > 4.4 && res!.ratio < 4.6, `ratio ~4.54, got ${res!.ratio}`);
            expectEqual(res!.aaNormal, true, "AA normal needs >= 4.5");
            expectEqual(res!.aaaNormal, false, "AAA normal needs >= 7");
            expectEqual(res!.aaaLarge, true, "AAA large needs >= 4.5");
          },
          expect: "4.54:1 clears AA/AAA-large but not AAA normal",
        },
        {
          name: "identical colors -> ratio ~1 (no match)",
          run: () => {
            const res = evaluateWcag("#808080", "#808080");
            expect(res !== null, "expected an evaluation");
            expect(res!.ratio >= 1 && res!.ratio < 1.1, `expected ~1:1, got ${res!.ratio}`);
            expectEqual(res!.aaNormal, false, "1:1 must not meet AA");
          },
          expect: "same fg/bg -> ~1:1, fails AA",
        },
        {
          name: "invalid color -> null",
          run: () => {
            expectEqual(evaluateWcag("nope", "#ffffff"), null);
          },
          expect: "malformed input -> null",
        },
      ],
    },
    {
      id: "color-picker",
      name: "Color Picker (multi-model)",
      cases: [
        {
          name: "red -> rgb/hsl/cmyk/hex all consistent",
          run: () => {
            expectDeepEqual(colorStateFromHex("#ff0000"), {
              rgb: { r: 255, g: 0, b: 0 },
              hsl: { h: 0, s: 100, l: 50 },
              cmyk: { c: 0, m: 100, y: 100, k: 0 },
              hex: "#FF0000",
            });
          },
          expect: "red -> correct RGB, HSL, CMYK, uppercase hex",
        },
        {
          name: "blue -> c100 m100 y0 k0",
          run: () => {
            const st = colorStateFromHex("#0000ff");
            expectDeepEqual(st!.cmyk, { c: 100, m: 100, y: 0, k: 0 });
            expectEqual(st!.hsl.h, 240);
          },
          expect: "blue -> hue 240, CMYK cyan+magenta",
        },
        {
          name: "RGB->CMYK black/white endpoints",
          run: () => {
            expectDeepEqual(rgbToCmyk({ r: 0, g: 0, b: 0 }), { c: 0, m: 0, y: 0, k: 100 });
            expectDeepEqual(rgbToCmyk({ r: 255, g: 255, b: 255 }), { c: 0, m: 0, y: 0, k: 0 });
          },
          expect: "black -> k:100, white -> all zero",
        },
        {
          name: "CMYK->RGB: pure cyan",
          run: () => {
            expectDeepEqual(cmykToRgb({ c: 100, m: 0, y: 0, k: 0 }), { r: 0, g: 255, b: 255 });
          },
          expect: "c:100 (no ink) -> cyan rgb(0,255,255)",
        },
        {
          name: "invalid hex -> null",
          run: () => {
            expectEqual(colorStateFromHex("#zzz"), null);
          },
          expect: "malformed hex -> null",
        },
      ],
    },
    {
      id: "palette-generator",
      name: "Palette Generator",
      cases: [
        {
          name: "complementary of red -> 2 colors, complement #00FFFF",
          run: () => {
            const pal = generatePalette("#ff0000", "complementary", 0);
            expectEqual(pal.length, 2, "expected base + complement");
            expectIncludes(pal[0].label, "Base");
            expectEqualsHex(pal[0].hex, "#FF0000");
            const comp = pal.find((c) => c.hex === "#00FFFF");
            expect(comp !== undefined, "expected complement #00FFFF");
          },
          expect: "complementary: base + opposite hue on the wheel",
        },
        {
          name: "triadic of blue -> 3 evenly-rotated hues",
          run: () => {
            const pal = generatePalette("#0000ff", "triadic", 0);
            expectEqual(pal.length, 3, "expected base + 2 triads");
            const hues = pal.map((c) => c.hsl.h).sort((a, b) => a - b);
            expectDeepEqual(hues, [0, 120, 240], "expected hues 0/120/240");
          },
          expect: "triadic: three hues 120° apart",
        },
        {
          name: "monochromatic count 5 -> same hue, spread lightness",
          run: () => {
            const pal = generatePalette("#00ff00", "monochromatic", 5);
            expectEqual(pal.length, 5, "expected 5 tones");
            for (const c of pal) expectEqual(c.hsl.h, 120, "hue must stay 120");
            const lightness = pal.map((c) => c.hsl.l);
            expect(new Set(lightness).size > 1, "expected distinct lightness values");
          },
          expect: "monochromatic: fixed hue, varied lightness",
        },
        {
          name: "split-complementary -> 3 colors, both splits present",
          run: () => {
            const pal = generatePalette("#ff0000", "split-complementary", 0);
            expectEqual(pal.length, 3, "expected base + 2 splits");
            expect(pal.some((c) => c.hex === "#00FF80"), "expected split #00FF80");
            expect(pal.some((c) => c.hex === "#0080FF"), "expected split #0080FF");
          },
          expect: "split-complementary: base + two offset hues",
        },
        {
          name: "invalid base -> empty palette",
          run: () => {
            expectDeepEqual(generatePalette("#zzz", "triadic", 0), []);
          },
          expect: "malformed base -> []",
        },
      ],
    },
    {
      id: "tailwind-color-matcher",
      name: "Tailwind Color Matcher",
      cases: [
        {
          name: "exact Tailwind green -> delta 0, named green-500",
          run: () => {
            const res = findNearestTailwind("#22c55e");
            expect(res !== null, "expected a match");
            expectEqual(res!.match.hex, "#22c55e");
            expectEqual(res!.match.name, "green-500");
            expectEqual(res!.match.delta, 0);
          },
          expect: "an exact Tailwind hex -> delta 0 with its token name",
        },
        {
          name: "exact Tailwind blue -> blue-500, 5 alternatives",
          run: () => {
            const res = findNearestTailwind("#3b82f6");
            expectEqual(res!.match.name, "blue-500");
            expectEqual(res!.alternatives.length, 5, "expected 5 alternatives");
            for (const alt of res!.alternatives) {
              expect(alt.delta >= 0, "delta must be non-negative");
            }
          },
          expect: "blue-500 matched exactly + 5 ranked alternatives",
        },
        {
          name: "unknown green still returns a plausible token",
          run: () => {
            const res = findNearestTailwind("#00ff00");
            expect(res !== null, "expected a match");
            const fam = res!.match.name.split("-")[0];
            expect(
              ["green", "emerald", "lime", "teal"].includes(fam),
              `expected green-family token, got ${res!.match.name}`,
            );
            expect(res!.alternatives.length === 5, "expected 5 alternatives");
          },
          expect: "off-palette green -> nearest green/emerald/lime token",
        },
        {
          name: "input echoes back uppercased",
          run: () => {
            const res = findNearestTailwind("#112233");
            expectEqualsHex(res!.inputHex, "#112233");
            expect(res!.match.delta >= 0, "expected non-negative delta");
          },
          expect: "inputHex is normalized/echoed",
        },
        {
          name: "invalid hex -> null",
          run: () => {
            expectEqual(findNearestTailwind("#zzz"), null);
          },
          expect: "malformed hex -> null",
        },
        {
          name: "swatch table is non-empty and well-formed",
          run: () => {
            const names = Object.keys(TAILWIND_COLORS);
            expect(names.length > 0, "expected a non-empty swatch table");
            for (const n of names) {
              expectMatchesHex(TAILWIND_COLORS[n]);
            }
          },
          expect: "every swatch entry is a #rrggbb value",
        },
      ],
    },
  ],
};

// --- local helpers (kept in-suite to mirror benchmarks/ helpers API) ---
interface HasHex {
  hex: string;
}
function expectEqualsHex(actual: string, upper: string): void {
  if (actual.toUpperCase() !== upper.toUpperCase()) {
    throw new Error(`expected ${upper}, got ${actual}`);
  }
}
function expectMatchesHex(v: string): void {
  if (!/^#[0-9a-fA-F]{6}$/.test(v)) throw new Error(`expected #rrggbb, got ${v}`);
}
