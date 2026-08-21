export interface UlidOptions {
  count: number;
  uppercase: boolean;
  monotonic: boolean;
}

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

function randomBytes(count: number): Uint8Array {
  const bytes = new Uint8Array(count);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < count; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return bytes;
}

function encodeTime(now: number): string {
  let t = now;
  let out = "";
  for (let i = 0; i < 10; i++) {
    out = CROCKFORD[t % 32] + out;
    t = Math.floor(t / 32);
  }
  return out;
}

function encodeRandom(bytes: Uint8Array): string {
  let out = "";
  let acc = 0;
  let bits = 0;
  for (let i = 0; i < bytes.length; i++) {
    acc = (acc << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += CROCKFORD[(acc >>> bits) & 31];
    }
  }
  if (bits > 0) out += CROCKFORD[(acc << (5 - bits)) & 31];
  return out;
}

function incrementBytes(bytes: Uint8Array): void {
  for (let i = bytes.length - 1; i >= 0; i--) {
    if (bytes[i] === 255) {
      bytes[i] = 0;
    } else {
      bytes[i]++;
      break;
    }
  }
}

let lastTime = -1;
let lastRandom: Uint8Array | null = null;

function generateUlid(monotonic: boolean, uppercase: boolean): string {
  const now = Date.now();
  let time = now;
  let random = randomBytes(10);

  if (monotonic) {
    if (now <= lastTime) {
      time = lastTime;
      random = lastRandom ?? randomBytes(10);
      incrementBytes(random);
    } else {
      lastTime = now;
      lastRandom = random;
    }
  } else {
    lastTime = -1;
    lastRandom = null;
  }

  const ulid = encodeTime(time) + encodeRandom(random);
  return uppercase ? ulid : ulid.toLowerCase();
}

export function generateUlids(opts: UlidOptions): string[] {
  const count = Math.max(1, Math.min(500, Math.floor(opts.count)));
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(generateUlid(opts.monotonic, opts.uppercase));
  }
  return out;
}