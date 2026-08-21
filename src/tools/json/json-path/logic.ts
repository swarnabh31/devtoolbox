export interface JsonPathResult {
  success: boolean;
  matches: unknown[];
  error?: string;
}

type Segment =
  | { type: "field"; name: string }
  | { type: "index"; index: number }
  | { type: "wildcard" }
  | { type: "recursive"; name?: string }
  | { type: "filter"; expr: CondExpr };

type CondExpr =
  | { op: "and"; left: CondExpr; right: CondExpr }
  | { op: "or"; left: CondExpr; right: CondExpr }
  | { op: "not"; expr: CondExpr }
  | { op: "literal"; value: boolean }
  | { op: "compare"; left: ValueExpr; right: ValueExpr; cmp: string };

type ValueExpr =
  | { kind: "number"; value: number }
  | { kind: "string"; value: string }
  | { kind: "bool"; value: boolean }
  | { kind: "null" }
  | { kind: "current" }
  | { kind: "field"; name: string };

class QueryParser {
  private i = 0;

  constructor(private s: string) {}

  private eof(): boolean {
    return this.i >= this.s.length;
  }

  private peek(): string {
    return this.s[this.i];
  }

  private ws(): void {
    while (!this.eof() && /\s/.test(this.peek())) this.i++;
  }

  private fail(msg: string): never {
    throw new Error(`Invalid JSONPath: ${msg} at position ${this.i}`);
  }

  private expect(char: string): void {
    this.ws();
    if (this.peek() !== char) this.fail(`expected '${char}'`);
    this.i++;
  }

  private readIdent(): string {
    this.ws();
    const start = this.i;
    while (!this.eof() && /[A-Za-z0-9_$]/.test(this.peek())) this.i++;
    return this.s.slice(start, this.i);
  }

  private readNumber(): number | null {
    this.ws();
    let j = this.i;
    let neg = false;
    if (this.s[j] === "-") {
      neg = true;
      j++;
    }
    let hasDigit = false;
    while (j < this.s.length && /[0-9]/.test(this.s[j])) {
      hasDigit = true;
      j++;
    }
    if (!hasDigit) return null;
    const value = parseInt(this.s.slice(this.i, j), 10);
    this.i = j;
    return neg ? -value : value;
  }

  private readString(): string {
    const quote = this.peek();
    this.i++;
    let out = "";
    while (!this.eof()) {
      const c = this.peek();
      if (c === quote) {
        this.i++;
        return out;
      }
      if (c === "\\") {
        this.i++;
        if (this.eof()) this.fail("unterminated string");
        const esc = this.peek();
        if (esc === "n") out += "\n";
        else if (esc === "t") out += "\t";
        else if (esc === "r") out += "\r";
        else out += esc;
        this.i++;
      } else {
        out += c;
        this.i++;
      }
    }
    this.fail("unterminated string");
  }

  parse(): Segment[] {
    this.ws();
    if (this.peek() !== "$") this.fail("expected '$' at the start");
    this.i++;
    const segments: Segment[] = [];

    while (!this.eof()) {
      this.ws();
      const c = this.peek();

      if (c === ".") {
        if (this.s[this.i + 1] === ".") {
          this.i += 2;
          this.ws();
          if (this.peek() === "*") {
            this.i++;
            segments.push({ type: "recursive" });
          } else if (this.peek() === "[") {
            segments.push({ type: "recursive" });
          } else {
            const name = this.readIdent();
            if (!name) this.fail("expected field name after '..'");
            segments.push({ type: "recursive", name });
          }
        } else {
          this.i++;
          const name = this.readIdent();
          if (!name) this.fail("expected field name after '.'");
          segments.push({ type: "field", name });
        }
      } else if (c === "[") {
        this.i++;
        this.ws();
        const cc = this.peek();
        if (cc === "*") {
          this.i++;
          this.expect("]");
          segments.push({ type: "wildcard" });
        } else if (cc === "?") {
          this.i++;
          this.expect("(");
          const expr = this.parseCond();
          this.expect(")");
          this.expect("]");
          segments.push({ type: "filter", expr });
        } else if (cc === "'" || cc === '"') {
          const str = this.readString();
          this.expect("]");
          segments.push({ type: "field", name: str });
        } else {
          const n = this.readNumber();
          if (n === null) this.fail("expected array index");
          this.expect("]");
          segments.push({ type: "index", index: n });
        }
      } else {
        this.fail(`unexpected character '${c}'`);
      }
    }

    return segments;
  }

  private parseCond(): CondExpr {
    return this.parseOr();
  }

  private parseOr(): CondExpr {
    let left = this.parseAnd();
    while (true) {
      this.ws();
      if (this.s.startsWith("||", this.i)) {
        this.i += 2;
        left = { op: "or", left, right: this.parseAnd() };
      } else {
        return left;
      }
    }
  }

  private parseAnd(): CondExpr {
    let left = this.parseUnary();
    while (true) {
      this.ws();
      if (this.s.startsWith("&&", this.i)) {
        this.i += 2;
        left = { op: "and", left, right: this.parseUnary() };
      } else {
        return left;
      }
    }
  }

  private parseUnary(): CondExpr {
    this.ws();
    if (this.peek() === "!") {
      this.i++;
      return { op: "not", expr: this.parseUnary() };
    }
    return this.parsePrimary();
  }

  private parsePrimary(): CondExpr {
    this.ws();
    if (this.peek() === "(") {
      this.i++;
      const expr = this.parseOr();
      this.expect(")");
      return expr;
    }
    return this.parseComparison();
  }

  private parseComparison(): CondExpr {
    const left = this.parseValue();
    this.ws();
    const pair = this.tryCmpOp();
    if (pair) {
      const right = this.parseValue();
      return { op: "compare", left, right, cmp: pair };
    }
    if (left.kind === "bool") return { op: "literal", value: left.value };
    this.fail("expected a comparison operator");
  }

  private tryCmpOp(): string | null {
    this.ws();
    const rest = this.s.slice(this.i);
    for (const op of ["==", "!=", "<=", ">=", "<", ">"]) {
      if (rest.startsWith(op)) {
        this.i += op.length;
        return op;
      }
    }
    return null;
  }

  private parseValue(): ValueExpr {
    this.ws();
    const c = this.peek();
    if (c === "@") {
      this.i++;
      this.ws();
      if (this.peek() === ".") {
        this.i++;
        const name = this.readIdent();
        if (!name) this.fail("expected field name after '@.'");
        return { kind: "field", name };
      }
      return { kind: "current" };
    }
    if (c === "'" || c === '"') return { kind: "string", value: this.readString() };
    if (/[0-9-]/.test(c)) {
      const n = this.readNumber();
      if (n !== null) return { kind: "number", value: n };
    }
    if (/[A-Za-z]/.test(c)) {
      const word = this.readIdent();
      if (word === "true") return { kind: "bool", value: true };
      if (word === "false") return { kind: "bool", value: false };
      if (word === "null") return { kind: "null" };
      this.fail(`unexpected identifier '${word}'`);
    }
    this.fail("expected a value");
  }
}

function collectAll(node: unknown, out: unknown[]): void {
  if (Array.isArray(node)) {
    for (const item of node) {
      out.push(item);
      collectAll(item, out);
    }
  } else if (node !== null && typeof node === "object") {
    for (const value of Object.values(node as Record<string, unknown>)) {
      out.push(value);
      collectAll(value, out);
    }
  }
}

function collectNamed(node: unknown, name: string, out: unknown[]): void {
  if (Array.isArray(node)) {
    for (const item of node) collectNamed(item, name, out);
  } else if (node !== null && typeof node === "object") {
    const obj = node as Record<string, unknown>;
    if (name in obj) out.push(obj[name]);
    for (const value of Object.values(obj)) collectNamed(value, name, out);
  }
}

function applySegment(node: unknown, segment: Segment): unknown[] {
  const out: unknown[] = [];
  switch (segment.type) {
    case "field":
      if (node !== null && typeof node === "object" && !Array.isArray(node)) {
        const obj = node as Record<string, unknown>;
        if (segment.name in obj) out.push(obj[segment.name]);
      }
      break;
    case "index":
      if (Array.isArray(node) && segment.index >= 0 && segment.index < node.length) {
        out.push(node[segment.index]);
      }
      break;
    case "wildcard":
      if (Array.isArray(node)) out.push(...node);
      else if (node !== null && typeof node === "object") {
        out.push(...Object.values(node as Record<string, unknown>));
      }
      break;
    case "filter":
      if (Array.isArray(node)) {
        for (const item of node) if (evalCond(segment.expr, item)) out.push(item);
      } else if (node !== null && typeof node === "object") {
        for (const item of Object.values(node as Record<string, unknown>)) {
          if (evalCond(segment.expr, item)) out.push(item);
        }
      }
      break;
    case "recursive":
      if (segment.name === undefined) collectAll(node, out);
      else collectNamed(node, segment.name, out);
      break;
  }
  return out;
}

function compareValues(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "string" && typeof b === "string") return a < b ? -1 : a > b ? 1 : 0;
  const an = Number(a);
  const bn = Number(b);
  if (!Number.isNaN(an) && !Number.isNaN(bn)) return an - bn;
  return String(a).localeCompare(String(b));
}

function evalCond(expr: CondExpr, ctx: unknown): boolean {
  switch (expr.op) {
    case "and":
      return evalCond(expr.left, ctx) && evalCond(expr.right, ctx);
    case "or":
      return evalCond(expr.left, ctx) || evalCond(expr.right, ctx);
    case "not":
      return !evalCond(expr.expr, ctx);
    case "literal":
      return expr.value;
    case "compare": {
      const left = evalValue(expr.left, ctx);
      const right = evalValue(expr.right, ctx);
      const cmp = compareValues(left, right);
      switch (expr.cmp) {
        case "==":
          return left === right;
        case "!=":
          return left !== right;
        case "<":
          return cmp < 0;
        case ">":
          return cmp > 0;
        case "<=":
          return cmp <= 0;
        case ">=":
          return cmp >= 0;
        default:
          return false;
      }
    }
    default:
      return false;
  }
}

function evalValue(expr: ValueExpr, ctx: unknown): unknown {
  switch (expr.kind) {
    case "number":
      return expr.value;
    case "string":
      return expr.value;
    case "bool":
      return expr.value;
    case "null":
      return null;
    case "current":
      return ctx;
    case "field": {
      if (ctx !== null && typeof ctx === "object" && expr.name in (ctx as Record<string, unknown>)) {
        return (ctx as Record<string, unknown>)[expr.name];
      }
      return undefined;
    }
    default:
      return undefined;
  }
}

function evalSegments(root: unknown, segments: Segment[]): unknown[] {
  let current: unknown[] = [root];
  for (const segment of segments) {
    const next: unknown[] = [];
    for (const node of current) {
      next.push(...applySegment(node, segment));
    }
    current = next;
  }
  return current;
}

export function evaluateJsonPath(jsonText: string, query: string): JsonPathResult {
  if (!jsonText.trim()) return { success: false, matches: [], error: "JSON input is empty" };
  let data: unknown;
  try {
    data = JSON.parse(jsonText);
  } catch (e) {
    return {
      success: false,
      matches: [],
      error: `Invalid JSON: ${e instanceof Error ? e.message : "parse error"}`,
    };
  }
  if (!query.trim()) return { success: false, matches: [], error: "Query is empty — try $.store.books[*].title" };
  try {
    const segments = new QueryParser(query.trim()).parse();
    return { success: true, matches: evalSegments(data, segments) };
  } catch (e) {
    return {
      success: false,
      matches: [],
      error: e instanceof Error ? e.message : "Invalid query",
    };
  }
}