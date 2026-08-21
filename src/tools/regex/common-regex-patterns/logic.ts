export interface RegexPatternEntry {
  id: string;
  category: string;
  name: string;
  pattern: string;
  flags: string;
  description: string;
  example: string;
  badExample: string;
}

export const COMMON_PATTERNS: RegexPatternEntry[] = [
  {
    id: "email",
    category: "Contact",
    name: "Email Address",
    pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
    flags: "",
    description: "Standard email: local-part@domain.tld with a 2+ letter TLD.",
    example: "user@example.com",
    badExample: "not-an-email",
  },
  {
    id: "url",
    category: "Network",
    name: "URL",
    pattern: "^(https?:\\/\\/)?([\\w-]+\\.)+[\\w-]{2,}(\\/\\S*)?$",
    flags: "i",
    description: "Matches http(s) URLs, optional protocol and path.",
    example: "https://devtoolbox.app/tools/regex",
    badExample: "not a url",
  },
  {
    id: "ipv4",
    category: "Network",
    name: "IPv4 Address",
    pattern: "^(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)$",
    flags: "",
    description: "Four octets between 0-255, dot separated.",
    example: "192.168.1.1",
    badExample: "999.1.1.1",
  },
  {
    id: "ipv6",
    category: "Network",
    name: "IPv6 Address",
    pattern:
      "^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]+|::(ffff(:0{1,4})?:)?((25[0-5]|(2[0-4]|1?[0-9])?[0-9])\\.){3}(25[0-5]|(2[0-4]|1?[0-9])?[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1?[0-9])?[0-9])\\.){3}(25[0-5]|(2[0-4]|1?[0-9])?[0-9]))$",
    flags: "",
    description: "Full IPv6 including shorthand ::, IPv4-embedded, and zone-index forms.",
    example: "2001:0db8:85a3:0000:0000:8a2e:0370:7334",
    badExample: "12345::gg",
  },
  {
    id: "date-iso",
    category: "Data & Format",
    name: "Date (YYYY-MM-DD)",
    pattern: "^(\\d{4})-(\\d{2})-(\\d{2})$",
    flags: "",
    description: "ISO 8601 calendar date. Note: does not range-check months/days.",
    example: "2024-12-31",
    badExample: "31/12/2024",
  },
  {
    id: "date-us",
    category: "Data & Format",
    name: "Date (MM/DD/YYYY)",
    pattern: "^(0[1-9]|1[0-2])\\/(0[1-9]|[12]\\d|3[01])\\/(19|20)\\d{2}$",
    flags: "",
    description: "US style date with valid month (01-12) and day (01-31) ranges.",
    example: "12/31/2024",
    badExample: "13/01/2024",
  },
  {
    id: "phone",
    category: "Contact",
    name: "Phone Number (US)",
    pattern: "^\\+?1?\\s?\\(?\\d{3}\\)?[\\s.-]?\\d{3}[\\s.-]?\\d{4}$",
    flags: "",
    description: "US phone with optional +1, area-code parens, and dot/space/dash separators.",
    example: "(555) 123-4567",
    badExample: "555-12-3456",
  },
  {
    id: "hex-color",
    category: "Data & Format",
    name: "Hex Color Code",
    pattern: "^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$",
    flags: "",
    description: "3- or 6-digit hex color, optionally prefixed with #.",
    example: "#a1b2c3",
    badExample: "#zzz",
  },
  {
    id: "uuid",
    category: "Data & Format",
    name: "UUID",
    pattern: "^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$",
    flags: "i",
    description: "RFC 4122 UUID with valid version (1-5) and variant (8-b) nibbles.",
    example: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    badExample: "not-a-uuid",
  },
  {
    id: "ssn",
    category: "Data & Format",
    name: "SSN",
    pattern: "^\\d{3}-\\d{2}-\\d{4}$",
    flags: "",
    description: "US Social Security number in XXX-XX-XXXX form.",
    example: "123-45-6789",
    badExample: "1234-567-89",
  },
  {
    id: "password",
    category: "Security",
    name: "Password (8+ w/ complexity)",
    pattern: "^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[^\\w\\s]).{8,}$",
    flags: "",
    description: "At least 8 chars with an uppercase, lowercase, digit, and symbol.",
    example: "Str0ng!pass",
    badExample: "weakpass1",
  },
  {
    id: "slug",
    category: "Data & Format",
    name: "URL Slug",
    pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$",
    flags: "",
    description: "Lowercase letters, digits, and single hyphens between words.",
    example: "my-awesome-slug",
    badExample: "My Slug!",
  },
  {
    id: "html-tag",
    category: "Markup",
    name: "HTML Tag",
    pattern: "^<\\/?[a-z][a-z0-9-]*(\\s[^>]*)?>$",
    flags: "i",
    description: "Opening or closing HTML element tag with optional attributes.",
    example: "<div class=\"box\">",
    badExample: "not a tag",
  },
  {
    id: "credit-card",
    category: "Security",
    name: "Credit Card Number",
    pattern: "^(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|6(?:011|5[0-9]{2})[0-9]{12})$",
    flags: "",
    description: "Visa, MasterCard, Amex, and Discover test numbers (no Luhn check).",
    example: "4111111111111111",
    badExample: "1234",
  },
];

export interface HighlightRange {
  start: number;
  end: number;
  text: string;
}

export interface PatternTestResult {
  ranges: HighlightRange[];
  matchCount: number;
  error?: string;
}

export function testPattern(
  entry: RegexPatternEntry,
  text: string
): PatternTestResult {
  try {
    const regex = new RegExp(entry.pattern, entry.flags.includes("g") ? entry.flags : entry.flags + "g");
    const ranges: HighlightRange[] = [];
    let m: RegExpExecArray | null;
    let limit = 0;
    while ((m = regex.exec(text)) !== null && limit < 1000) {
      limit++;
      if (m[0].length === 0) {
        regex.lastIndex++;
        continue;
      }
      ranges.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
    }
    return { ranges, matchCount: ranges.length };
  } catch (err) {
    return {
      ranges: [],
      matchCount: 0,
      error: err instanceof Error ? err.message : "Invalid regular expression",
    };
  }
}