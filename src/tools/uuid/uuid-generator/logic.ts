import { v4 as uuidv4 } from "uuid";

export function generateUuids(count: number = 1, uppercase: boolean = false, hyphens: boolean = true): string[] {
  const result: string[] = [];
  const safeCount = Math.min(Math.max(1, count), 1000);

  for (let i = 0; i < safeCount; i++) {
    let id = uuidv4();
    if (!hyphens) {
      id = id.replace(/-/g, "");
    }
    if (uppercase) {
      id = id.toUpperCase();
    }
    result.push(id);
  }

  return result;
}
