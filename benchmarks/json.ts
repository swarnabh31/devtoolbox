import type { Suite } from "./core";
import { expect, expectEqual, expectDeepEqual, expectIncludes } from "./helpers";
import { escapeJsonString } from "../src/tools/json/escape-json/logic";
import { diffJson } from "../src/tools/json/json-diff/logic";
import { formatJson, minifyJson } from "../src/tools/json/json-formatter/logic";
import { transformJson } from "../src/tools/json/json-minifier/logic";
import { evaluateJsonPath } from "../src/tools/json/json-path/logic";
import { jsonToYaml } from "../src/tools/json/json-to-yaml/logic";
import { validateJson, positionToLineColumn } from "../src/tools/json/json-validator/logic";
import { parseJson, typeOf, typeColor, stringifyNode, previewNode } from "../src/tools/json/json-viewer/logic";
import { unescapeJsonString } from "../src/tools/json/unescape-json/logic";
import { yamlToJson } from "../src/tools/json/yaml-to-json/logic";

export const suite: Suite = {
  category: "json",
  categoryLabel: "JSON",
  tools: [
    {
      id: "escape-json",
      name: "Escape JSON",
      cases: [
        {
          name: "escape double quotes",
          run: () => {
            const r = escapeJsonString('say "hi" there', {
              escapeDoubleQuotes: true,
              escapeSingleQuotes: false,
              escapeNewlines: false,
              escapeBackslashes: false,
            });
            expectEqual(r, 'say \\"hi\\" there');
          },
          expect: 'each " becomes \"',
        },
        {
          name: "escape single quotes",
          run: () => {
            const r = escapeJsonString("it's a 'test'", {
              escapeDoubleQuotes: false,
              escapeSingleQuotes: true,
              escapeNewlines: false,
              escapeBackslashes: false,
            });
            expectEqual(r, "it\\'s a \\'test\\'");
          },
          expect: "each ' becomes \\'",
        },
        {
          name: "escape newline and tab",
          run: () => {
            const r = escapeJsonString("a\nb\tc", {
              escapeDoubleQuotes: false,
              escapeSingleQuotes: false,
              escapeNewlines: true,
              escapeBackslashes: false,
            });
            expectEqual(r, "a\\nb\\tc");
          },
          expect: "\n -> \\n, \t -> \\t",
        },
        {
          name: "escape backslashes",
          run: () => {
            const r = escapeJsonString("C:\\path\\to\\file", {
              escapeDoubleQuotes: false,
              escapeSingleQuotes: false,
              escapeNewlines: false,
              escapeBackslashes: true,
            });
            expectEqual(r, "C:\\\\path\\\\to\\\\file");
          },
          expect: "each \\ becomes \\\\",
        },
        {
          name: "all options on, mixed input",
          run: () => {
            const r = escapeJsonString('a"b\'c\nd', {
              escapeDoubleQuotes: true,
              escapeSingleQuotes: true,
              escapeNewlines: true,
              escapeBackslashes: true,
            });
            expectEqual(r, 'a\\"b\\\'c\\nd');
          },
          expect: "each special char escaped independently",
        },
        {
          name: "empty input and all-off identity",
          run: () => {
            const opts = {
              escapeDoubleQuotes: false,
              escapeSingleQuotes: false,
              escapeNewlines: false,
              escapeBackslashes: false,
            };
            expectEqual(escapeJsonString("", opts), "");
            expectEqual(escapeJsonString('"it\'s"', opts), '"it\'s"');
          },
          expect: "empty stays empty; all-off returns input unchanged",
        },
      ],
    },
    {
      id: "json-diff",
      name: "JSON Diff",
      cases: [
        {
          name: "identical inputs -> no diffs",
          run: () => {
            const r = diffJson('{"a":1,"b":[1,2]}', '{"a":1,"b":[1,2]}');
            expect(!r.error, `unexpected error: ${r.error}`);
            expectEqual(r.addedCount, 0);
            expectEqual(r.removedCount, 0);
            expectEqual(r.changedCount, 0);
          },
          expect: "equal documents produce zero counts",
        },
        {
          name: "added key detected",
          run: () => {
            const r = diffJson('{"a":1}', '{"a":1,"b":2}');
            expect(!r.error, `unexpected error: ${r.error}`);
            expectEqual(r.addedCount, 1);
            expectEqual(r.removedCount, 0);
            expectEqual(r.changedCount, 0);
            expectEqual(r.added[0].path, "$.b");
            expectEqual(r.added[0].kind, "added");
          },
          expect: "new key $.b reported as added",
        },
        {
          name: "removed key detected",
          run: () => {
            const r = diffJson('{"a":1,"b":2}', '{"a":1}');
            expectEqual(r.removedCount, 1);
            expectEqual(r.addedCount, 0);
            expectEqual(r.removed[0].path, "$.b");
          },
          expect: "dropped key $.b reported as removed",
        },
        {
          name: "changed value detected with from/to",
          run: () => {
            const r = diffJson('{"a":1}', '{"a":2}');
            expectEqual(r.changedCount, 1);
            expectEqual(r.changed[0].path, "$.a");
            expectEqual(r.changed[0].from, "1");
            expectEqual(r.changed[0].to, "2");
          },
          expect: "$.a changed 1 -> 2",
        },
        {
          name: "array growth reported at index path",
          run: () => {
            const r = diffJson("[1,2]", "[1,2,3]");
            expectEqual(r.addedCount, 1);
            expectEqual(r.added[0].path, "$[2]");
            expectEqual(r.removedCount, 0);
          },
          expect: "[1,2] -> [1,2,3] adds index 2",
        },
        {
          name: "invalid JSON in A surfaces error",
          run: () => {
            const r = diffJson("{bad:", "{}");
            expect(!!r.error, "expected an error");
            expectIncludes(r.error, "input A");
          },
          expect: "bad A -> error mentioning input A",
        },
      ],
    },
    {
      id: "json-formatter",
      name: "JSON Formatter",
      cases: [
        {
          name: "2-space pretty format",
          run: () => {
            const input = '{"a":1,"b":[1,2]}';
            const res = formatJson(input, 2);
            expect(res.success === true, `expected success, got ${res.error}`);
            expectEqual(res.output, JSON.stringify({ a: 1, b: [1, 2] }, null, 2));
          },
          expect: "output matches JSON.stringify(..., null, 2)",
        },
        {
          name: "custom indent of 4",
          run: () => {
            const res = formatJson('{"a":1}', 4);
            expect(res.success === true, `expected success, got ${res.error}`);
            expectEqual(res.output, JSON.stringify({ a: 1 }, null, 4));
            expectIncludes(res.output, "    \"a\": 1");
          },
          expect: "4-space indentation",
        },
        {
          name: "minify strips formatting",
          run: () => {
            const res = minifyJson('  { "a" : 1 , "b" : [ 1 , 2 ] }  ');
            expect(res.success === true, `expected success, got ${res.error}`);
            expectEqual(res.output, '{"a":1,"b":[1,2]}');
          },
          expect: "compact, whitespace removed",
        },
        {
          name: "empty input rejected",
          run: () => {
            const f = formatJson("   ");
            expect(f.success === false, "expected failure");
            expectIncludes(f.error ?? "", "empty");
            const m = minifyJson("");
            expect(m.success === false, "expected failure");
          },
          expect: "blank input -> failure with empty error",
        },
        {
          name: "invalid JSON rejected",
          run: () => {
            const f = formatJson("{bad:");
            expect(f.success === false, "expected failure");
            expect(!!f.error, "expected error message");
            const m = minifyJson("{bad:");
            expect(m.success === false, "expected failure");
          },
          expect: "malformed JSON -> failure, no throw",
        },
      ],
    },
    {
      id: "json-minifier",
      name: "JSON Minifier",
      cases: [
        {
          name: "minify (indent 0) reports byte savings",
          run: () => {
            const input = ' { "a" : 1 , "b" : [ 1 , 2 , 3 ] } ';
            const res = transformJson(input, 0);
            expect(res.success === true, `expected success, got ${res.error}`);
            expectEqual(res.output, '{"a":1,"b":[1,2,3]}');
            expectEqual(res.inputBytes, input.length, "ascii bytes == length");
            expectEqual(res.outputBytes, res.output.length);
            expect(res.outputBytes < res.inputBytes, "minified must be smaller");
          },
          expect: "compact output, outputBytes < inputBytes",
        },
        {
          name: "pretty (indent 2) grows the payload",
          run: () => {
            const input = '{"a":1,"b":2}';
            const res = transformJson(input, 2);
            expect(res.success === true, `expected success, got ${res.error}`);
            expectEqual(res.output, JSON.stringify({ a: 1, b: 2 }, null, 2));
            expect(res.outputBytes > res.inputBytes, "pretty must be larger");
          },
          expect: "pretty output larger than compact input",
        },
        {
          name: "output round-trips to same data",
          run: () => {
            const input = '{"x":{"y":[true,null,5]}}';
            const res = transformJson(input, 2);
            expect(res.success === true);
            expectDeepEqual(JSON.parse(res.output), JSON.parse(input));
          },
          expect: "pretty output reparses to identical structure",
        },
        {
          name: "empty input rejected",
          run: () => {
            const res = transformJson("", 0);
            expect(res.success === false, "expected failure");
            expectIncludes(res.error ?? "", "empty");
            expectEqual(res.inputBytes, 0);
            expectEqual(res.outputBytes, 0);
          },
          expect: "blank -> failure + zero byte counts",
        },
        {
          name: "invalid JSON rejected",
          run: () => {
            const res = transformJson("{nope", 2);
            expect(res.success === false, "expected failure");
            expect(!!res.error, "expected an error message");
          },
          expect: "malformed -> failure, no throw",
        },
      ],
    },
    {
      id: "json-path",
      name: "JSON Path",
      cases: [
        {
          name: "dotted field path",
          run: () => {
            const res = evaluateJsonPath('{"store":{"name":"BookShop"}}', "$.store.name");
            expect(res.success === true, `expected success, got ${res.error}`);
            expectDeepEqual(res.matches, ["BookShop"]);
          },
          expect: "$.store.name -> [\"BookShop\"]",
        },
        {
          name: "array index access",
          run: () => {
            const res = evaluateJsonPath('{"arr":[10,20,30]}', "$.arr[1]");
            expect(res.success === true, `expected success, got ${res.error}`);
            expectDeepEqual(res.matches, [20]);
          },
          expect: "$.arr[1] -> [20]",
        },
        {
          name: "wildcard over array",
          run: () => {
            const res = evaluateJsonPath('{"arr":[1,2,3]}', "$.arr[*]");
            expect(res.success === true, `expected success, got ${res.error}`);
            expectDeepEqual(res.matches, [1, 2, 3]);
          },
          expect: "$.arr[*] -> all elements in order",
        },
        {
           name: "recursive descent collects named fields",
           run: () => {
             const data = '{"a":{"price":1},"b":{"c":{"price":2}}}';
             const res = evaluateJsonPath(data, "$..price");
             expect(res.success === true, `expected success, got ${res.error}`);
             expectDeepEqual(res.matches, [1, 2]);
           },
           expect: "$..price finds nested prices at any depth",
        },
        {
          name: "filter expression with numeric compare",
          run: () => {
            const data = '{"books":[{"title":"a","price":5},{"title":"b","price":50}]}';
            const res = evaluateJsonPath(data, "$.books[?(@.price < 10)]");
            expect(res.success === true, `expected success, got ${res.error}`);
            expectEqual(res.matches.length, 1);
            expectEqual((res.matches[0] as { price: number }).price, 5);
          },
          expect: "only books with price < 10 match",
        },
        {
          name: "empty query rejected",
          run: () => {
            const res = evaluateJsonPath("{}", "  ");
            expect(res.success === false, "expected failure");
            expect(!!res.error, "expected an error message");
          },
          expect: "blank query -> failure",
        },
        {
          name: "invalid JSON rejected",
          run: () => {
            const res = evaluateJsonPath("{bad", "$.a");
            expect(res.success === false, "expected failure");
            expectIncludes(res.error ?? "", "Invalid JSON");
          },
          expect: "malformed JSON -> failure",
        },
      ],
    },
    {
      id: "json-to-yaml",
      name: "JSON to YAML",
      cases: [
        {
          name: "flat object to YAML",
          run: () => {
            const res = jsonToYaml('{"name":"Bob","age":30}');
            expect(res.success === true, `expected success, got ${res.error}`);
            expectIncludes(res.output, "name: Bob");
            expectIncludes(res.output, "age: 30");
          },
          expect: "keys mapped to 'key: value' lines",
        },
        {
          name: "array to YAML list",
          run: () => {
            const res = jsonToYaml("[1,2,3]");
            expect(res.success === true, `expected success, got ${res.error}`);
            expectIncludes(res.output, "- 1");
            expectIncludes(res.output, "- 3");
          },
          expect: "each element on its own '- item' line",
        },
        {
          name: "nested object indentation",
          run: () => {
            const res = jsonToYaml('{"a":{"b":true}}');
            expect(res.success === true, `expected success, got ${res.error}`);
            expectIncludes(res.output, "a:");
            expectIncludes(res.output, "  b: true");
          },
          expect: "nested key indented under parent",
        },
        {
          name: "boolean and null scalars preserved",
          run: () => {
            const res = jsonToYaml('{"x":null,"ok":true,"z":false}');
            expect(res.success === true, `expected success, got ${res.error}`);
            expectIncludes(res.output, "x: null");
            expectIncludes(res.output, "ok: true");
            expectIncludes(res.output, "z: false");
          },
          expect: "null/boolean round-trip as YAML scalars",
        },
        {
          name: "empty input rejected",
          run: () => {
            const res = jsonToYaml("   ");
            expect(res.success === false, "expected failure");
            expectIncludes(res.error ?? "", "empty");
          },
          expect: "blank -> failure",
        },
        {
          name: "invalid JSON rejected",
          run: () => {
            const res = jsonToYaml("{no");
            expect(res.success === false, "expected failure");
            expect(!!res.error, "expected an error message");
          },
          expect: "malformed JSON -> failure",
        },
      ],
    },
    {
      id: "json-validator",
      name: "JSON Validator",
      cases: [
        {
          name: "valid object returns pretty output",
          run: () => {
            const res = validateJson('{"a":1,"b":2}');
            expect(res.success === true, `expected success, got ${res.error}`);
            expectEqual(res.pretty, JSON.stringify({ a: 1, b: 2 }, null, 2));
          },
          expect: "pretty = JSON.stringify(..., null, 2)",
        },
        {
          name: "valid scalar returns pretty",
          run: () => {
            const res = validateJson('"hello"');
            expect(res.success === true, `expected success, got ${res.error}`);
            expectEqual(res.pretty, '"hello"');
            const num = validateJson("42");
            expect(num.success === true);
            expectEqual(num.pretty, "42");
          },
          expect: "scalars accepted, pretty = source",
        },
        {
          name: "empty input rejected",
          run: () => {
            const res = validateJson("   ");
            expect(res.success === false, "expected failure");
            expectIncludes(res.error ?? "", "empty");
          },
          expect: "blank -> failure",
        },
        {
          name: "invalid JSON rejected with message",
          run: () => {
            const res = validateJson('{"a":}');
            expect(res.success === false, "expected failure");
            expect(!!res.error, "expected an error message");
          },
          expect: "malformed -> failure, no throw",
        },
        {
          name: "positionToLineColumn first line",
          run: () => {
            const text = "line1\nline2";
            expectDeepEqual(positionToLineColumn(text, 0), { line: 1, column: 1 });
            expectDeepEqual(positionToLineColumn(text, 4), { line: 1, column: 5 });
          },
          expect: "pos on line 1 -> line 1, column = pos+1",
        },
        {
          name: "positionToLineColumn crosses newline",
          run: () => {
            const text = "line1\nline2";
            expectDeepEqual(positionToLineColumn(text, 6), { line: 2, column: 1 });
            expectDeepEqual(positionToLineColumn(text, 10), { line: 2, column: 5 });
          },
          expect: "pos on/after newline -> line 2",
        },
      ],
    },
    {
      id: "json-viewer",
      name: "JSON Viewer",
      cases: [
        {
          name: "parse nested JSON into data",
          run: () => {
            const res = parseJson('{"a":1,"b":[true,null]}');
            expect(res.success === true, `expected success, got ${res.error}`);
            expectDeepEqual(res.data, { a: 1, b: [true, null] });
          },
          expect: "data deep-equals the parsed structure",
        },
        {
          name: "parse scalar JSON",
          run: () => {
            expectEqual(parseJson("42").data, 42);
            expectEqual(parseJson('"hi"').data, "hi");
            expectEqual(parseJson("true").data, true);
          },
          expect: "scalars parsed to native values",
        },
        {
          name: "invalid JSON fails with error",
          run: () => {
            const res = parseJson("{nope");
            expect(res.success === false, "expected failure");
            expect(!!res.error, "expected an error message");
            expect((res as { data?: unknown }).data === undefined, "no data on failure");
          },
          expect: "malformed -> failure, no data",
        },
        {
          name: "typeOf classifies all JSON types",
          run: () => {
            expectEqual(typeOf(null), "null");
            expectEqual(typeOf([]), "array");
            expectEqual(typeOf({}), "object");
            expectEqual(typeOf("s"), "string");
            expectEqual(typeOf(5), "number");
            expectEqual(typeOf(true), "boolean");
          },
          expect: "each value mapped to its JsonType",
        },
        {
          name: "typeColor returns Tailwind classes",
          run: () => {
            expectIncludes(typeColor("object"), "text-amber");
            expectIncludes(typeColor("string"), "text-emerald");
            expectIncludes(typeColor("number"), "text-purple");
          },
          expect: "type -> color class mapping",
        },
        {
          name: "stringifyNode renders primitives and null",
          run: () => {
            expectEqual(stringifyNode(null), "null");
            expectEqual(stringifyNode(undefined), "undefined");
            expectEqual(stringifyNode("x"), '"x"');
            expectEqual(stringifyNode(5), "5");
          },
          expect: "null/undefined named, strings quoted, numbers raw",
        },
        {
          name: "previewNode summarizes containers",
          run: () => {
            expectEqual(previewNode([]), "[ 0 items ]");
            expectEqual(previewNode([1]), "[ 1 item ]");
            expectEqual(previewNode({}), "{ 0 keys }");
            expectEqual(previewNode({ a: 1 }), "{ 1 key }");
          },
          expect: "singular/plural item and key counts",
        },
      ],
    },
    {
      id: "unescape-json",
      name: "Unescape JSON",
      cases: [
        {
          name: "unescapes newline, CR, tab",
          run: () => {
            const res = unescapeJsonString('"\\n\\r\\t"');
            expect(res.success === true, `expected success, got ${res.error}`);
            expectEqual(res.output, '"' + "\n" + "\r" + "\t" + '"');
          },
          expect: "\\n \\r \\t become real control chars",
        },
        {
          name: "unescapes unicode \\u",
          run: () => {
            const res = unescapeJsonString('"\\u0041\\u0062"');
            expect(res.success === true, `expected success, got ${res.error}`);
            expectEqual(res.output, '"Ab"');
          },
          expect: "\\u0041 \\u0062 -> Ab",
        },
        {
          name: "literal double backslash collapses",
          run: () => {
            const res = unescapeJsonString("a\\\\b");
            expect(res.success === true, `expected success, got ${res.error}`);
            expectEqual(res.output, "a\\b");
          },
          expect: "double backslash collapses to single",
        },
        {
          name: "no escapes -> identity",
          run: () => {
            const res = unescapeJsonString("plain text");
            expect(res.success === true, `expected success, got ${res.error}`);
            expectEqual(res.output, "plain text");
          },
          expect: "unchanged when no escape sequences",
        },
        {
          name: "trailing backslash rejected",
          run: () => {
            const res = unescapeJsonString('x\\');
            expect(res.success === false, "expected failure");
            expectIncludes(res.error ?? "", "Trailing backslash");
          },
          expect: "dangling backslash -> failure",
        },
        {
          name: "unknown escape rejected",
          run: () => {
            const res = unescapeJsonString("\\z");
            expect(res.success === false, "expected failure");
            expectIncludes(res.error ?? "", "Unknown escape");
          },
          expect: "\\z is not a valid escape",
        },
      ],
    },
    {
      id: "yaml-to-json",
      name: "YAML to JSON",
      cases: [
        {
          name: "flat mapping to JSON",
          run: () => {
            const res = yamlToJson("a: 1\nb: hello");
            expect(res.success === true, `expected success, got ${res.error}`);
            expectDeepEqual(JSON.parse(res.output), { a: 1, b: "hello" });
          },
          expect: "'a: 1' + 'b: hello' -> {a:1,b:\"hello\"}",
        },
        {
          name: "nested mapping",
          run: () => {
            const res = yamlToJson("a:\n  b: true\n  c: null");
            expect(res.success === true, `expected success, got ${res.error}`);
            expectDeepEqual(JSON.parse(res.output), { a: { b: true, c: null } });
          },
          expect: "indentation becomes nesting",
        },
        {
          name: "sequence to JSON array",
          run: () => {
            const res = yamlToJson("- 1\n- 2\n- 3");
            expect(res.success === true, `expected success, got ${res.error}`);
            expectDeepEqual(JSON.parse(res.output), [1, 2, 3]);
          },
          expect: "block list -> [1,2,3]",
        },
        {
          name: "scalar YAML",
          run: () => {
            const res = yamlToJson("42");
            expect(res.success === true, `expected success, got ${res.error}`);
            expectDeepEqual(JSON.parse(res.output), 42);
          },
          expect: "bare scalar -> JSON number",
        },
        {
          name: "empty input rejected",
          run: () => {
            const res = yamlToJson("   ");
            expect(res.success === false, "expected failure");
            expectIncludes(res.error ?? "", "empty");
          },
          expect: "blank -> failure",
        },
        {
          name: "invalid YAML rejected",
          run: () => {
            const res = yamlToJson("a: b: c");
            expect(res.success === false, "expected failure");
            expect(!!res.error, "expected an error message");
          },
          expect: "ambiguous mapping -> failure",
        },
      ],
    },
  ],
};
