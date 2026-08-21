export function shuffleLines(input: string, keepFirstN: number): string {
  const lines = input.split(/\r?\n/);
  const keep = Math.max(0, Math.min(lines.length, Math.floor(keepFirstN)));

  const head = lines.slice(0, keep);
  const tail = lines.slice(keep);

  for (let i = tail.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tail[i], tail[j]] = [tail[j], tail[i]];
  }

  return head.concat(tail).join("\n");
}