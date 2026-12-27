import type { Level } from "./catalogue"
import type { Locale } from "./i18n"
import letterLevels from "./letter-levels.json"

export const LETTER_COUNTS = [4, 5, 6] as const
export type LetterCount = (typeof LETTER_COUNTS)[number]

/** What opens a word length: levels finished in the other modes, or coins. Four letters are always open. */
export const LETTER_UNLOCKS: Readonly<Record<LetterCount, { levels: number; coins: number }>> = {
  4: { levels: 0, coins: 0 },
  5: { levels: 20, coins: 30 },
  6: { levels: 50, coins: 60 },
}

export interface LettersProgress {
  /** Levels finished for each word length. A length never played is absent. */
  finished: Partial<Record<LetterCount, number>>
  /** Word lengths opened with coins. */
  bought: LetterCount[]
}

const LEVELS: Partial<Record<Locale, Record<LetterCount, Level[]>>> = letterLevels

export function isLetterCount(value: unknown): value is LetterCount {
  return LETTER_COUNTS.some((letters) => letters === value)
}

/** The levels of one word length, or null in a language that has no choice of length. */
export function letterLevelsFor(locale: Locale, letters: LetterCount): Level[] | null {
  return LEVELS[locale]?.[letters] ?? null
}

/** How many levels are still to finish, in the other modes, before a word length opens. 0 once it is open. */
export function levelsToUnlock(
  letters: LetterCount,
  progress: LettersProgress,
  classicFinished: number
): number {
  // A length already played stays open: the server remembers its levels after a reinstall, not its purchase.
  if (progress.bought.includes(letters) || (progress.finished[letters] ?? 0) > 0) return 0
  const elsewhere = LETTER_COUNTS.filter((other) => other !== letters).reduce(
    (total, other) => total + (progress.finished[other] ?? 0),
    classicFinished
  )
  return Math.max(0, LETTER_UNLOCKS[letters].levels - elsewhere)
}
