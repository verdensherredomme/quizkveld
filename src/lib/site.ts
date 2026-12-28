export const DEFAULT_PLACE = "Oslo";

export const PERIODS = {
  "i-kveld": "I kveld",
  "i-morgen": "I morgen",
  "denne-uka": "Denne uka",
} as const;

export type Period = keyof typeof PERIODS;

// Shared with the browser without importing the date helpers and pipeline schemas.
export function quizCount(count: number): string {
  return count === 1 ? "1 quiz" : `${count} quizer`;
}
