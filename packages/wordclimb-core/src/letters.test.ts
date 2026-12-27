import { describe, expect, it } from "vitest"
import { CATALOGUE } from "./catalogue"
import { hasDefinition } from "./definitions"
import { validateCatalogue } from "./ladder-validation"
import { LETTER_COUNTS, LETTER_UNLOCKS, letterLevelsFor, levelsToUnlock } from "./letters"

const pair = (level: { beginWord: string; endWord: string }) =>
  [level.beginWord, level.endWord].sort().join("|")

describe("levelsToUnlock", () => {
  const nothing = { finished: {}, bought: [] }

  it("leaves four letters open and counts down the others", () => {
    expect(levelsToUnlock(4, nothing, 0)).toBe(0)
    expect(levelsToUnlock(5, nothing, 0)).toBe(LETTER_UNLOCKS[5].levels)
    expect(levelsToUnlock(6, nothing, 0)).toBe(LETTER_UNLOCKS[6].levels)
  })

  it("adds up the levels finished in every other mode", () => {
    expect(levelsToUnlock(5, { finished: { 4: 12 }, bought: [] }, 5)).toBe(3)
    expect(levelsToUnlock(5, { finished: { 4: 12 }, bought: [] }, 8)).toBe(0)
  })

  it("opens a length that was bought, or already played", () => {
    expect(levelsToUnlock(6, { finished: {}, bought: [6] }, 0)).toBe(0)
    expect(levelsToUnlock(6, { finished: { 6: 1 }, bought: [] }, 0)).toBe(0)
  })
})

describe("the levels by word length", () => {
  it("exist in French only", () => {
    expect(letterLevelsFor("en", 4)).toBeNull()
  })

  it.each(LETTER_COUNTS)("are valid ladders of %i letters, easiest first, with definitions", (letters) => {
    const levels = letterLevelsFor("fr", letters)!
    expect(levels.length).toBeGreaterThanOrEqual(100)
    expect(validateCatalogue(levels)).toEqual([])
    expect(levels.every((level) => level.beginWord.length === letters)).toBe(true)
    const rungs = levels.map((level) => level.wordLadder.length)
    expect(rungs).toEqual([...rungs].sort((a, b) => a - b))
    expect(levels.flatMap((level) => level.wordLadder).filter((word) => !hasDefinition(word, "fr"))).toEqual([])
  })

  it.each(LETTER_COUNTS)("never repeat a classic puzzle (%i letters)", (letters) => {
    const classic = new Set(CATALOGUE.fr.map(pair))
    expect(letterLevelsFor("fr", letters)!.filter((level) => classic.has(pair(level)))).toEqual([])
  })
})
