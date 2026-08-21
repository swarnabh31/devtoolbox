export interface RegexToken {
  token: string;
  meaning: string;
  example: string;
  phrase: string;
}

export interface RegexExplainResult {
  ok: boolean;
  error?: string;
  tokens: RegexToken[];
  summary: string;
}

const SHORTHANDS: Record<string, { meaning: string; example: string; phrase: string }> = {
  d: { meaning: "Any digit character", example: "\\d matches '5' in 'abc5'", phrase: "a digit" },
  D: { meaning: "Any non-digit character", example: "\\D matches 'a' in 'a5'", phrase: "a non-digit" },
  w: { meaning: "Any word character (A-Z, a-z, 0-9, _)", example: "\\w matches 'a' and '_'", phrase: "a word character" },
  W: { meaning: "Any non-word character", example: "\\W matches '!' in 'a!'", phrase: "a non-word character" },
  s: { meaning: "Any whitespace (space, tab, newline)", example: "\\s matches the space in 'a b'", phrase: "whitespace" },
  S: { meaning: "Any non-whitespace character", example: "\\S matches 'a' in 'a b'", phrase: "a non-whitespace character" },
  b: { meaning: "Word boundary (edge of a word)", example: "\\bcat\\b matches 'cat' in 'a cat'", phrase: "a word boundary" },
  B: { meaning: "Non-word boundary", example: "\\B matches between 'l' and 'l' in 'hello'", phrase: "a non-word boundary" },
};

const CONTROL_ESCAPES: Record<string, string> = {
  n: "newline (\\n)",
  t: "tab (\\t)",
  r: "carriage return (\\r)",
  f: "form feed (\\f)",
  v: "vertical tab (\\v)",
  "0": "null character",
};

function describeClass(content: string): { meaning: string; example: string } {
  let negated = false;
  let body = content;
  if (body.startsWith("^")) {
    negated = true;
    body = body.slice(1);
  }

  const parts: string[] = [];
  let j = 0;
  while (j < body.length) {
    const ch = body[j];
    if (j + 2 < body.length && body[j + 1] === "-") {
      parts.push(`${ch}-${body[j + 2]}`);
      j += 3;
    } else if (ch === "\\" && j + 1 < body.length) {
      parts.push(`\\${body[j + 1]}`);
      j += 2;
    } else {
      parts.push(ch);
      j += 1;
    }
  }

  const listed = parts.join(", ");
  const short = body.length > 24 ? body.slice(0, 24) + "…" : body;
  return {
    meaning: negated
      ? `Any character NOT in the set {${listed}}`
      : `Any single character in the set {${listed}}`,
    example: negated
      ? `[^${short}] excludes those characters`
      : `[${short}] matches one of those characters`,
  };
}

function findMatchingParen(pattern: string, open: number): number {
  let depth = 0;
  let inClass = false;
  for (let i = open; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === "\\") {
      i++;
      continue;
    }
    if (inClass) {
      if (c === "]") inClass = false;
      continue;
    }
    if (c === "[") inClass = true;
    else if (c === "(") depth++;
    else if (c === ")") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

export function explainRegex(pattern: string): RegexExplainResult {
  const tokens: RegexToken[] = [];
  const phrases: string[] = [];
  let i = 0;
  const n = pattern.length;

  const pushToken = (t: RegexToken) => {
    tokens.push(t);
    if (t.phrase) phrases.push(t.phrase);
  };

  const pushQuantifier = (t: RegexToken) => {
    tokens.push(t);
    if (phrases.length > 0) phrases[phrases.length - 1] += ` ${t.phrase}`;
    else phrases.push(t.phrase);
  };

  while (i < n) {
    const c = pattern[i];

    if (c === "\\") {
      if (i + 1 >= n) {
        return { ok: false, error: "Trailing backslash at the end of the pattern.", tokens: [], summary: "" };
      }
      const e = pattern[i + 1];
      if (SHORTHANDS[e]) {
        const s = SHORTHANDS[e];
        pushToken({ token: `\\${e}`, meaning: s.meaning, example: s.example, phrase: s.phrase });
      } else if (CONTROL_ESCAPES[e]) {
        pushToken({
          token: `\\${e}`,
          meaning: `Escape: ${CONTROL_ESCAPES[e]}`,
          example: `\\${e} matches the ${CONTROL_ESCAPES[e]}`,
          phrase: `the ${CONTROL_ESCAPES[e]}`,
        });
      } else if ("^*+?()[]{}|.$".includes(e)) {
        pushToken({
          token: `\\${e}`,
          meaning: `Escaped literal "${e}" (matches the character itself)`,
          example: `\\${e} matches '${e}'`,
          phrase: `the literal character '${e}'`,
        });
      } else {
        pushToken({
          token: `\\${e}`,
          meaning: `Escaped character "${e}"`,
          example: `\\${e} matches '${e}'`,
          phrase: `the escaped character '${e}'`,
        });
      }
      i += 2;
      continue;
    }

    if (c === "[") {
      const close = pattern.indexOf("]", i + 1);
      if (close === -1) {
        return { ok: false, error: "Unterminated character class: missing closing ']'.", tokens: [], summary: "" };
      }
      const inner = pattern.slice(i + 1, close);
      const desc = describeClass(inner);
      pushToken({
        token: pattern.slice(i, close + 1),
        meaning: desc.meaning,
        example: desc.example,
        phrase: `any character in the set [${inner.length > 20 ? inner.slice(0, 20) + "…" : inner}]`,
      });
      i = close + 1;
      continue;
    }

    if (c === "(") {
      const close = findMatchingParen(pattern, i);
      if (close === -1) {
        return { ok: false, error: "Unbalanced parenthesis: missing closing ')'.", tokens: [], summary: "" };
      }
      const groupSrc = pattern.slice(i, close + 1);
      let meaning = "Capturing group";
      let example = "(abc) captures 'abc' into a numbered group";
      let phrase = "a group";
      if (groupSrc.startsWith("(?:")) {
        meaning = "Non-capturing group (groups tokens without capturing them)";
        example = "(?:ab)+ matches 'abab' without a capture";
        phrase = "a non-capturing group";
      } else if (groupSrc.startsWith("(?=")) {
        meaning = "Positive lookahead (matches if followed by this)";
        example = "x(?=y) matches 'x' only when followed by 'y'";
        phrase = "a positive lookahead";
      } else if (groupSrc.startsWith("(?!")) {
        meaning = "Negative lookahead (matches if NOT followed by this)";
        example = "x(?!y) matches 'x' not followed by 'y'";
        phrase = "a negative lookahead";
      } else if (groupSrc.startsWith("(?<=")) {
        meaning = "Positive lookbehind (matches if preceded by this)";
        example = "(?<=y)x matches 'x' preceded by 'y'";
        phrase = "a positive lookbehind";
      } else if (groupSrc.startsWith("(?<!")) {
        meaning = "Negative lookbehind (matches if NOT preceded by this)";
        example = "(?<!y)x matches 'x' not preceded by 'y'";
        phrase = "a negative lookbehind";
      } else if (groupSrc.startsWith("(?<")) {
        const name = groupSrc.match(/^\(\?<([A-Za-z_]\w*)>/)?.[1] ?? "name";
        meaning = `Named capturing group (?<${name}>)`;
        example = `(?<${name}>\\w+) captures into a group named '${name}'`;
        phrase = `a named group '${name}'`;
      }
      pushToken({ token: groupSrc, meaning, example, phrase });
      i = close + 1;
      continue;
    }

    if (c === "*" || c === "+" || c === "?") {
      const lazy = pattern[i + 1] === "?";
      const suffix = lazy ? "?" : "";
      const defs: Record<string, { meaning: string; example: string; phrase: string }> = {
        "*": {
          meaning: "Quantifier: zero or more times (greedy)",
          example: "a* matches '', 'a', 'aaa'",
          phrase: "repeated zero or more times",
        },
        "+": {
          meaning: "Quantifier: one or more times (greedy)",
          example: "a+ matches 'a', 'aaa'",
          phrase: "repeated one or more times",
        },
        "?": {
          meaning: "Quantifier: zero or one time (optional)",
          example: "a? matches '' or 'a'",
          phrase: "optional (zero or one time)",
        },
      };
      const def = defs[c];
      pushQuantifier({
        token: c + suffix,
        meaning: lazy ? `${def.meaning} — lazy (matches as few as possible)` : def.meaning,
        example: def.example,
        phrase: def.phrase,
      });
      i += lazy ? 2 : 1;
      continue;
    }

    if (c === "{") {
      const m = pattern.slice(i).match(/^\{(\d+)(,(\d*)?)?\}/);
      if (m) {
        const min = m[1];
        const hasComma = m[2] !== undefined;
        const max = m[3];
        let meaning: string;
        let example: string;
        let phrase: string;
        if (hasComma && max !== undefined && max !== "") {
          meaning = `Quantifier: between ${min} and ${max} times`;
          example = `a{${min},${max}} matches ${min} to ${max} of 'a'`;
          phrase = `repeated ${min} to ${max} times`;
        } else if (hasComma) {
          meaning = `Quantifier: at least ${min} times`;
          example = `a{${min},} matches ${min} or more of 'a'`;
          phrase = `repeated at least ${min} times`;
        } else {
          meaning = `Quantifier: exactly ${min} times`;
          example = `a{${min}} matches exactly ${min} of 'a'`;
          phrase = `repeated exactly ${min} times`;
        }
        pushQuantifier({ token: m[0], meaning, example, phrase });
        i += m[0].length;
        continue;
      }
      pushToken({ token: c, meaning: "Literal '{' (not a valid quantifier here)", example: "{ matches '{'", phrase: "the literal '{'" });
      i += 1;
      continue;
    }

    if (c === "^") {
      pushToken({ token: "^", meaning: "Anchor: start of string (or line with the m flag)", example: "^abc matches 'abc' at the start", phrase: "the start of the string" });
      i += 1;
      continue;
    }

    if (c === "$") {
      pushToken({ token: "$", meaning: "Anchor: end of string (or line with the m flag)", example: "abc$ matches 'abc' at the end", phrase: "the end of the string" });
      i += 1;
      continue;
    }

    if (c === "|") {
      pushToken({ token: "|", meaning: "Alternation: match either the left or the right side (OR)", example: "cat|dog matches 'cat' or 'dog'", phrase: "OR" });
      i += 1;
      continue;
    }

    if (c === ".") {
      pushToken({ token: ".", meaning: "Any single character (except line terminators)", example: "a.c matches 'abc'", phrase: "any single character" });
      i += 1;
      continue;
    }

    let j = i;
    while (
      j < n &&
      !"[\\()*+?{^$|].".includes(pattern[j]) &&
      pattern[j] !== "]" &&
      pattern[j] !== "}"
    ) {
      j++;
    }
    if (j > i) {
      const lit = pattern.slice(i, j);
      const shown = lit.length > 30 ? lit.slice(0, 30) + "…" : lit;
      pushToken({
        token: lit,
        meaning: lit.length === 1 ? `Literal character "${lit}"` : `Literal characters "${shown}"`,
        example: lit.length === 1 ? `'${lit}' matches itself literally` : `Matches the literal text '${shown}'`,
        phrase: `the literal '${shown}'`,
      });
      i = j;
      continue;
    }

    pushToken({ token: c, meaning: `Literal "${c}"`, example: `${c} matches '${c}'`, phrase: `the literal '${c}'` });
    i += 1;
  }

  const summary =
    tokens.length === 0
      ? "No tokens to describe — enter a pattern to analyze."
      : `This pattern describes: ${phrases.join(", ")}.`;

  return { ok: true, tokens, summary };
}