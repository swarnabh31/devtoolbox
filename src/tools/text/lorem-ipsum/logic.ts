export type LoremUnit = "paragraphs" | "sentences" | "words";

const WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing",
  "elit", "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore",
  "et", "dolore", "magna", "aliqua", "enim", "ad", "minim", "veniam",
  "quis", "nostrud", "exercitation", "ullamco", "laboris", "nisi",
  "aliquip", "ex", "ea", "commodo", "consequat", "duis", "aute", "irure",
  "in", "reprehenderit", "voluptate", "velit", "esse", "cillum", "eu",
  "fugiat", "nulla", "pariatur", "excepteur", "sint", "occaecat",
  "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia",
  "deserunt", "mollit", "anim", "id", "est", "laborum",
];

const OPENING =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeSentence(): string {
  const count = randomInt(8, 16);
  const words: string[] = [];
  for (let i = 0; i < count; i++) {
    words.push(WORDS[randomInt(0, WORDS.length - 1)]);
  }
  const sentence = words.join(" ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1) + ".";
}

export function generateLorem(unit: LoremUnit, count: number, includeOpening: boolean): string {
  const n = Math.max(0, Math.floor(count));
  let openingUsed = false;
  const opening = (): string | null => {
    if (includeOpening && !openingUsed) {
      openingUsed = true;
      return OPENING;
    }
    return null;
  };

  if (unit === "words") {
    const words: string[] = [];
    const openingWords = opening();
    if (openingWords) words.push(...openingWords.split(" "));
    while (words.length < n) {
      words.push(WORDS[randomInt(0, WORDS.length - 1)]);
    }
    return words.slice(0, n).join(" ");
  }

  if (unit === "sentences") {
    const sentences: string[] = [];
    for (let i = 0; i < n; i++) {
      sentences.push(opening() ?? makeSentence());
    }
    return sentences.join(" ");
  }

  const paragraphs: string[] = [];
  for (let i = 0; i < n; i++) {
    const sentences: string[] = [];
    const count = randomInt(3, 6);
    for (let j = 0; j < count; j++) {
      sentences.push(opening() ?? makeSentence());
    }
    paragraphs.push(sentences.join(" "));
  }
  return paragraphs.join("\n\n");
}