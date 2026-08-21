import type { Suite } from "./core";
import {
  expect,
  expectEqual,
  expectIncludes,
  expectNotIncludes,
  expectMatches,
} from "./helpers";
import {
  buildBorderRadius,
  type RadiusParams,
} from "../src/tools/css/border-radius-generator/logic";
import {
  hexToRgba as shadowRgba,
  layerToCss,
  buildBoxShadow,
  newLayer,
  type ShadowLayer,
} from "../src/tools/css/box-shadow-generator/logic";
import {
  computeClamp,
  roundTo,
  type ClampParams,
} from "../src/tools/css/clamp-calculator/logic";
import {
  minifyCss,
  prettyCss,
  SAMPLE_CSS,
} from "../src/tools/css/css-minifier/logic";
import {
  buildFlexCss,
  type FlexParams,
} from "../src/tools/css/flexbox-playground/logic";
import {
  buildGlassCss,
  buildGlassCssString,
  DEFAULT_PARAMS as GLASS_DEFAULTS,
  type GlassParams,
} from "../src/tools/css/glassmorphism-generator/logic";
import {
  buildGradient,
  type GradientParams,
} from "../src/tools/css/gradient-generator/logic";
import {
  buildGridCss,
  cellColor,
  type GridParams,
} from "../src/tools/css/grid-playground/logic";
import {
  buildNeumorphShadow,
  neumorphBackground,
  type NeumorphParams,
} from "../src/tools/css/neumorphism-generator/logic";
import {
  buildTextShadow,
  type TextShadowParams,
} from "../src/tools/css/text-shadow-generator/logic";

const radius = (tl: number, tr: number, br: number, bl: number, unit: RadiusParams["unit"] = "px"): RadiusParams => ({
  topLeft: tl,
  topRight: tr,
  bottomRight: br,
  bottomLeft: bl,
  unit,
});

const clampBase: ClampParams = {
  minPx: 16,
  prefPx: 24,
  maxPx: 36,
  minVw: 320,
  maxVw: 1280,
  decimals: 2,
};

export const suite: Suite = {
  category: "css",
  categoryLabel: "CSS",
  tools: [
    {
      id: "border-radius-generator",
      name: "Border Radius Generator",
      cases: [
        {
          name: "all corners equal -> \"8px 8px 8px 8px\"",
          run: () => {
            expectEqual(buildBorderRadius(radius(8, 8, 8, 8)), "8px 8px 8px 8px");
          },
          expect: "TL TR BR BL px values in order",
        },
        {
          name: "distinct corners -> \"10px 20px 30px 40px\"",
          run: () => {
            expectEqual(
              buildBorderRadius(radius(10, 20, 30, 40)),
              "10px 20px 30px 40px",
            );
          },
          expect: "order TL TR BR BL",
        },
        {
          name: "zero corners -> \"0px 0px 0px 0px\"",
          run: () => {
            const out = buildBorderRadius(radius(0, 0, 0, 0));
            expectEqual(out, "0px 0px 0px 0px");
            expectNotIncludes(out, "undefined");
            expectNotIncludes(out, "NaN");
          },
          expect: "zero min values render as 0px",
        },
        {
          name: "percent unit -> \"50% 10% 50% 10%\"",
          run: () => {
            expectEqual(buildBorderRadius(radius(50, 10, 50, 10, "%")), "50% 10% 50% 10%");
          },
          expect: "unit applied to every corner",
        },
      ],
    },
    {
      id: "box-shadow-generator",
      name: "Box Shadow Generator",
      note: "BUG: opacity is a 0-100 percent from the UI slider, but layerToCss multiplies it by 100 for the alpha -> invalid rgba like alpha 3500 (box-shadow-generator/logic.ts:24)",
      cases: [
        {
          name: "single layer structure offset/blur/spread/rgba",
          run: () => {
            const out = layerToCss(newLayer(1));
            expectMatches(out, /^4px 8px 16px 0px rgba\(15, 23, 42, [\d.]+\)$/);
            expectNotIncludes(out, "undefined");
            expectNotIncludes(out, "NaN");
          },
          expect: "\"4px 8px 16px 0px rgba(15, 23, 42, ...)\"",
        },
        {
          name: "opacity 35% from UI -> alpha 0.35",
          run: () => {
            const out = layerToCss(newLayer(1));
            expectIncludes(out, "rgba(15, 23, 42, 0.35)");
          },
          expect: "UI opacity is percent (35) so alpha must be 0.35",
        },
        {
          name: "inset flag -> \"inset\" prefix",
          run: () => {
            const l: ShadowLayer = { ...newLayer(1), inset: true };
            const out = layerToCss(l);
            expect(out.startsWith("inset "));
            expectNotIncludes(out, "undefined");
          },
          expect: "inset shadows start with the inset keyword",
        },
        {
          name: "multiple layers joined by comma",
          run: () => {
            const a: ShadowLayer = { ...newLayer(1), color: "#112233" };
            const b: ShadowLayer = { ...newLayer(2), offsetX: 0, offsetY: 0, blur: 40, spread: -6, color: "#3b82f6" };
            const out = buildBoxShadow([a, b]);
            expectIncludes(out, ", ");
            expectIncludes(out, "0px 0px 40px -6px", "second layer values");
            expectIncludes(out, "#112233".length > 0 ? "rgba(17, 34, 51" : "rgba(17, 34, 51");
          },
          expect: "buildBoxShadow joins layers with \", \"",
        },
        {
          name: "hexToRgba: short hex, bare hex, invalid hex",
          run: () => {
            expectEqual(shadowRgba("#fff", 0.5), "rgba(255, 255, 255, 0.5)");
            expectEqual(shadowRgba("ff0000", 1), "rgba(255, 0, 0, 1)");
            expectEqual(shadowRgba("nothex", 0.7), "rgba(0, 0, 0, 0.7)");
          },
          expect: "3-char expansion, no-# hex, NaN fallback to black",
        },
      ],
    },
    {
      id: "clamp-calculator",
      name: "Clamp Calculator",
      cases: [
        {
          name: "standard params -> exact clamp(px) string",
          run: () => {
            const r = computeClamp(clampBase);
            expect(r.px === "clamp(16px, calc(2.08vw +9.33px), 36px)", `got px=${r.px}`);
            expectEqual(r.vwPercent, 2.08);
            expectEqual(r.interceptPx, 9.33);
            expectNotIncludes(r.px, "undefined");
            expectNotIncludes(r.px, "NaN");
          },
          expect: "clamp(16px, calc(2.08vw +9.33px), 36px)",
        },
        {
          name: "line passes through min/max anchor points",
          run: () => {
            const r = computeClamp(clampBase);
            const atMin = (r.vwPercent * clampBase.minVw) / 100 + r.interceptPx;
            const atMax = (r.vwPercent * clampBase.maxVw) / 100 + r.interceptPx;
            expect(Math.abs(atMin - clampBase.minPx) < 0.05, `atMin=${atMin}`);
            expect(Math.abs(atMax - clampBase.maxPx) < 0.05, `atMax=${atMax}`);
          },
          expect: "resolved size = minPx at minVw, maxPx at maxVw",
        },
        {
          name: "negative intercept renders with minus sign",
          run: () => {
            const r = computeClamp({
              minPx: 100,
              prefPx: 200,
              maxPx: 300,
              minVw: 400,
              maxVw: 800,
              decimals: 2,
            });
            expectEqual(r.px, "clamp(100px, calc(50vw -100px), 300px)");
          },
          expect: "intercept < 0 -> \"calc(50vw -100px)\"",
        },
        {
          name: "rem variant + rem conversion (1rem = 16px)",
          run: () => {
            const r = computeClamp(clampBase);
            expectEqual(r.rem, "clamp(1rem, calc(0.13vw +0.583rem), 2.25rem)");
            expectEqual(roundTo(24 / 16, 3), 1.5);
          },
          expect: "px values divided by 16 for rem",
        },
        {
          name: "invalid viewport / size ordering -> error",
          run: () => {
            expect(computeClamp({ ...clampBase, minVw: 1280, maxVw: 320 }).error);
            expect(computeClamp({ ...clampBase, minPx: 40, maxPx: 20 }).error);
            expect(computeClamp({ ...clampBase, prefPx: 500 }).error);
          },
          expect: "min<max viewport, min<=max size, pref between -> otherwise error string",
        },
      ],
    },
    {
      id: "css-minifier",
      name: "CSS Minifier",
      cases: [
        {
          name: "whitespace stripped from simple rule",
          run: () => {
            const res = minifyCss("  .a  {  color :  red;  }  ");
            expect(res.success === true, `error=${res.error}`);
            expectEqual(res.output, ".a{color:red}");
            expect(res.output.length < "  .a  {  color :  red;  }  ".length);
          },
          expect: "\"  .a  { color : red; }  \" -> \".a{color:red}\"",
        },
        {
          name: "multiple rules, shorter than input, keeps declarations",
          run: () => {
            const res = minifyCss(SAMPLE_CSS);
            expect(res.success === true, `error=${res.error}`);
            expect(res.output.length < SAMPLE_CSS.length, "output must be shorter");
            expectIncludes(res.output, "color:#fff");
            expectIncludes(res.output, "border-radius:6px");
            expectNotIncludes(res.output, "undefined");
            expectNotIncludes(res.output, "NaN");
          },
          expect: "sample minifies shorter, declarations intact",
        },
        {
          name: "comments are removed by minify",
          run: () => {
            const res = minifyCss("/* banner */\n.a { color: red; }");
            expect(res.success === true);
            expectNotIncludes(res.output, "banner");
            expectIncludes(res.output, ".a{color:red}");
          },
          expect: "minifier drops comments (source strips them at line 33)",
        },
        {
          name: "urls and quoted strings keep inner spaces",
          run: () => {
            const res = minifyCss(".a{background:url( img/hero photo .png )}");
            expect(res.success === true, `error=${res.error}`);
            expectIncludes(res.output, "url( img/hero photo .png )");
            const res2 = minifyCss('x{content :"a , b" ;}');
            expectIncludes(res2.output, '"a , b"', "string contents preserved");
          },
          expect: "protected tokens survive whitespace stripping",
        },
        {
          name: "empty input -> failure result",
          run: () => {
            const res = minifyCss("   ");
            expect(res.success === false);
            expect(res.error, "error message present");
          },
          expect: "whitespace-only input rejected",
        },
        {
          name: "pretty-print adds newlines and indentation",
          run: () => {
            const min = minifyCss(".a{color:red;margin:0}").output;
            const res = prettyCss(min);
            expect(res.success === true, `error=${res.error}`);
            expect(res.output.includes("\n"), "multi-line output");
            expectIncludes(res.output, "color: red");
            expect(res.output.length > min.length, "pretty longer than min");
          },
          expect: "min -> pretty round trip expands whitespace again",
        },
      ],
    },
    {
      id: "flexbox-playground",
      name: "Flexbox Playground",
      cases: [
        {
          name: "defaults -> full declaration block",
          run: () => {
            const css = buildFlexCss({ direction: "row", justify: "center", align: "center", wrap: "nowrap", gap: 12 });
            expectIncludes(css, "display: flex");
            expectIncludes(css, "flex-direction: row");
            expectIncludes(css, "justify-content: center");
            expectIncludes(css, "align-items: center");
            expectIncludes(css, "flex-wrap: nowrap");
            expectIncludes(css, "gap: 12px");
            expectNotIncludes(css, "undefined");
          },
          expect: "display:flex + chosen props for each value",
        },
        {
          name: "column-reverse / space-between / stretch / gap 0",
          run: () => {
            const css = buildFlexCss({ direction: "column-reverse", justify: "space-between", align: "stretch", wrap: "wrap-reverse", gap: 0 });
            expectIncludes(css, "flex-direction: column-reverse");
            expectIncludes(css, "justify-content: space-between");
            expectIncludes(css, "align-items: stretch");
            expectIncludes(css, "flex-wrap: wrap-reverse");
            expectIncludes(css, "gap: 0px");
            expectNotIncludes(css, "NaN");
          },
          expect: "extreme values rendered verbatim",
        },
        {
          name: "gap with larger value -> px suffix",
          run: () => {
            const css: string = buildFlexCss({ direction: "row", justify: "flex-end", align: "baseline", wrap: "wrap", gap: 48 });
            expectIncludes(css, "gap: 48px");
            expectIncludes(css, "display: flex");
          },
          expect: "gap slider value + px",
        },
      ],
    },
    {
      id: "glassmorphism-generator",
      name: "Glassmorphism Generator",
      note: "BUG: opacity/borderOpacity are 0-100 percents from the UI, but buildGlassCss multiplies by 100 for the alpha -> invalid rgba like 1800 (glassmorphism-generator/logic.ts:30-31)",
      cases: [
        {
          name: "backdrop-filter blur + saturate per params",
          run: () => {
            const parts = buildGlassCss({ blur: 14, opacity: 18, borderOpacity: 22, saturation: 160, color: "#ffffff", radius: 20 });
            expectEqual(parts.backdropFilter, "blur(14px) saturate(160%)");
            expectEqual(parts.webkitBackdropFilter, parts.backdropFilter);
            expectEqual(parts.borderRadius, 20);
            expectNotIncludes(parts.backdropFilter, "undefined");
          },
          expect: "\"blur(14px) saturate(160%)\" + webkit mirror",
        },
        {
          name: "background opacity 18% -> translucent rgba alpha 0.18",
          run: () => {
            const parts = buildGlassCss({ ...GLASS_DEFAULTS, opacity: 18 });
            expect(parts.background === "rgba(255, 255, 255, 0.18)", `got ${parts.background}`);
          },
          expect: "UI opacity is percent (18) so alpha must be 0.18",
        },
        {
          name: "intensity (blur/saturation) changes values",
          run: () => {
            const a = buildGlassCss({ blur: 4, opacity: 10, borderOpacity: 10, saturation: 100, color: "#000000", radius: 8 });
            const b = buildGlassCss({ blur: 40, opacity: 10, borderOpacity: 10, saturation: 400, color: "#000000", radius: 8 });
            expectIncludes(a.backdropFilter, "blur(4px) saturate(100%)");
            expectIncludes(b.backdropFilter, "blur(40px) saturate(400%)");
            expect(a.backdropFilter !== b.backdropFilter);
            expectIncludes(a.background, "rgba(0, 0, 0,");
          },
          expect: "sliders feed blur()/saturate() and background alpha",
        },
        {
          name: "css string contains all glass properties",
          run: () => {
            const s = buildGlassCssString(buildGlassCss(GLASS_DEFAULTS));
            expectIncludes(s, "backdrop-filter: blur(14px) saturate(160%)");
            expectIncludes(s, "-webkit-backdrop-filter: blur(14px) saturate(160%)");
            expectIncludes(s, "border-radius: 20px");
            expectNotIncludes(s, "undefined");
            expectNotIncludes(s, "NaN");
          },
          expect: "full property set in emitted CSS string",
        },
      ],
    },
    {
      id: "gradient-generator",
      name: "Gradient Generator",
      cases: [
        {
          name: "linear 135deg with 3 percentage stops",
          run: () => {
            const css = buildGradient({
              type: "linear",
              angle: 135,
              stops: [
                { id: 1, color: "#3b82f6", position: 0 },
                { id: 2, color: "#a855f7", position: 50 },
                { id: 3, color: "#ec4899", position: 100 },
              ],
            });
            expectEqual(css, "linear-gradient(135deg, #3b82f6 0%, #a855f7 50%, #ec4899 100%)");
            expectNotIncludes(css, "undefined");
          },
          expect: "linear-gradient(angle, color pos%, ...)",
        },
        {
          name: "radial -> circle, angle ignored",
          run: () => {
            const css = buildGradient({ type: "radial", angle: 99, stops: [{ id: 1, color: "#fff", position: 10 }, { id: 2, color: "#000", position: 90 }] });
            expectEqual(css, "radial-gradient(circle, #fff 10%, #000 90%)");
            expectNotIncludes(css, "99deg");
          },
          expect: "radial-gradient(circle, stops)",
        },
        {
          name: "conic -> from angle deg",
          run: () => {
            const css = buildGradient({ type: "conic", angle: 45, stops: [{ id: 1, color: "#f00", position: 0 }, { id: 2, color: "#0f0", position: 100 }] });
            expectEqual(css, "conic-gradient(from 45deg, #f00 0%, #0f0 100%)");
          },
          expect: "conic-gradient(from 45deg, stops)",
        },
        {
          name: "linear 0deg and single stop still valid",
          run: () => {
            const css = buildGradient({ type: "linear", angle: 0, stops: [{ id: 1, color: "#123456", position: 100 }] });
            expectEqual(css, "linear-gradient(0deg, #123456 100%)");
            expectNotIncludes(css, "NaN");
          },
          expect: "degenerate params still produce valid CSS",
        },
      ],
    },
    {
      id: "grid-playground",
      name: "Grid Playground",
      cases: [
        {
          name: "4x3 grid, gap 8, row auto-flow",
          run: () => {
            const css = buildGridCss({ columns: 4, rows: 3, gap: 8, autoFlow: "row" });
            expectIncludes(css, "display: grid");
            expectIncludes(css, "grid-template-columns: repeat(4, 1fr)");
            expectIncludes(css, "grid-template-rows: repeat(3, 1fr)");
            expectIncludes(css, "gap: 8px");
            expectIncludes(css, "grid-auto-flow: row");
            expectNotIncludes(css, "undefined");
          },
          expect: "display:grid + template rows/cols + gap",
        },
        {
          name: "single column, wide gap, column dense",
          run: () => {
            const css: string = buildGridCss({ columns: 1, rows: 10, gap: 24, autoFlow: "column dense" });
            expectIncludes(css, "grid-template-columns: repeat(1, 1fr)");
            expectIncludes(css, "grid-template-rows: repeat(10, 1fr)");
            expectIncludes(css, "gap: 24px");
            expectIncludes(css, "grid-auto-flow: column dense");
            expectNotIncludes(css, "NaN");
          },
          expect: "slider values flow into repeat()/gap",
        },
        {
          name: "gap 0 renders \"gap: 0px\"",
          run: () => {
            expectIncludes(buildGridCss({ columns: 2, rows: 2, gap: 0, autoFlow: "row" }), "gap: 0px");
          },
          expect: "zero gap is valid CSS",
        },
        {
          name: "cellColor cycles the 8-color palette",
          run: () => {
            expectEqual(cellColor(0), "#0ea5e9");
            expectEqual(cellColor(7), "#14b8a6");
            expectEqual(cellColor(8), "#0ea5e9");
            expectNotIncludes(cellColor(99), "undefined");
          },
          expect: "index mod 8 palette lookup",
        },
      ],
    },
    {
      id: "neumorphism-generator",
      name: "Neumorphism Generator",
      cases: [
        {
          name: "light mode 60% intensity -> light/dark shadow pair",
          run: () => {
            const out = buildNeumorphShadow({ distance: 8, blur: 16, intensity: 60, lightMode: true, rounded: true });
            expectEqual(
              out,
              "8px 8px 16px 0px rgba(255, 255, 255, 0.54), -8px -8px 16px 0px rgba(163, 177, 198, 0.54)",
            );
            expectNotIncludes(out, "undefined");
          },
          expect: "two shadows: white highlight + slate shadow, i*0.9 alpha",
        },
        {
          name: "dark mode -> white 0.21 + black 0.54",
          run: () => {
            const out = buildNeumorphShadow({ distance: 8, blur: 16, intensity: 60, lightMode: false, rounded: true });
            expectEqual(
              out,
              "8px 8px 16px 0px rgba(255, 255, 255, 0.21), -8px -8px 16px 0px rgba(0, 0, 0, 0.54)",
            );
          },
          expect: "dark mode swaps highlight color to 35% alpha white",
        },
        {
          name: "distance 0 clamped to 1px, negative offsets mirrored",
          run: () => {
            const out = buildNeumorphShadow({ distance: 0, blur: 12, intensity: 100, lightMode: true, rounded: false });
            expectIncludes(out, "1px 1px 12px 0px", "distance clamped to >=1");
            expectIncludes(out, "-1px -1px 12px 0px");
            expectIncludes(out, "rgba(255, 255, 255, 0.9)");
          },
          expect: "Math.max(1, distance); full intensity -> 0.9 alpha",
        },
        {
          name: "background per theme + zero intensity alphas",
          run: () => {
            expectEqual(neumorphBackground(true), "#e0e5ec");
            expectEqual(neumorphBackground(false), "#2a2a30");
            const out = buildNeumorphShadow({ distance: 8, blur: 16, intensity: 0, lightMode: true, rounded: true });
            expectIncludes(out, "rgba(255, 255, 255, 0)");
            expectIncludes(out, "rgba(163, 177, 198, 0)");
            expectNotIncludes(out, "NaN");
          },
          expect: "theme backgrounds + intensity 0 -> transparent shadows",
        },
      ],
    },
    {
      id: "text-shadow-generator",
      name: "Text Shadow Generator",
      note: "BUG: opacity is a 0-100 percent from the UI slider, but buildTextShadow multiplies it by 100 for the alpha -> invalid rgba like alpha 4500 (text-shadow-generator/logic.ts:21)",
      cases: [
        {
          name: "offsets + blur structure",
          run: () => {
            const out = buildTextShadow({ offsetX: 2, offsetY: 4, blur: 10, color: "#0f172a", opacity: 45 });
            expectMatches(out, /^2px 4px 10px rgba\(15, 23, 42, [\d.]+\)$/);
            expectNotIncludes(out, "undefined");
          },
          expect: "\"Xpx Ypx Zpx rgba(r, g, b, a)\"",
        },
        {
          name: "opacity 45% from UI -> alpha 0.45",
          run: () => {
            const out = buildTextShadow({ offsetX: 2, offsetY: 4, blur: 10, color: "#0f172a", opacity: 45 });
            expectIncludes(out, "rgba(15, 23, 42, 0.45)");
          },
          expect: "UI opacity is percent (45) so alpha must be 0.45",
        },
        {
          name: "zero offsets / glow style",
          run: () => {
            const out = buildTextShadow({ offsetX: 0, offsetY: 0, blur: 24, color: "#22d3ee", opacity: 90 });
            expectMatches(out, /^0px 0px 24px rgba\(34, 211, 238, [\d.]+\)$/);
          },
          expect: "0 0 blur -> glow shadow",
        },
        {
          name: "negative offsets + short hex color",
          run: () => {
            const out = buildTextShadow({ offsetX: -3, offsetY: -3, blur: 5, color: "#fff", opacity: 50 });
            expectMatches(out, /^-3px -3px 5px rgba\(255, 255, 255, [\d.]+\)$/);
            expectNotIncludes(out, "NaN");
          },
          expect: "negative offsets and 3-char hex expansion",
        },
      ],
    },
  ],
};
