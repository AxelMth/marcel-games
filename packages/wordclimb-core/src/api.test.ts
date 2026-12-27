import { afterEach, describe, expect, it, vi } from "vitest"
import { createWordClimbApi, isLevelResult, type LevelResult } from "./api"

const result: LevelResult = {
  attempts: 4,
  timeSpent: 31,
  hintsUsed: 1,
  gameMode: "NORMAL",
  locale: "FR",
  beginWord: "CHAT",
  endWord: "CHEF",
  wordLadder: ["CHAS"],
}

function answer(body: unknown, status = 200) {
  return vi.fn(async (_url: string, _init?: RequestInit) => new Response(JSON.stringify(body), { status }))
}

afterEach(() => vi.unstubAllGlobals())

describe("isLevelResult", () => {
  it("accepts a finished level and refuses a damaged one", () => {
    expect(isLevelResult(result)).toBe(true)
    expect(isLevelResult({ ...result, wordLadder: [1] })).toBe(false)
    expect(isLevelResult({ ...result, gameMode: "CLASSIC" })).toBe(false)
    expect(isLevelResult({ ...result, attempts: -1 })).toBe(false)
  })
})

describe("createWordClimbApi", () => {
  const api = createWordClimbApi("https://api.test")

  it("counts the levels finished in each mode from the levels about to be played", async () => {
    const fetch = answer({ worldLevel: 8, letterLevels: { "4": 3, "5": 1, "9": 4 } })
    vi.stubGlobal("fetch", fetch)
    await expect(api.progress("a b")).resolves.toEqual({ classic: 7, letters: { 4: 2 } })
    expect(fetch.mock.calls[0]?.[0]).toBe("https://api.test/progress?userId=a%20b")
  })

  it("reads a server that knows nothing of word lengths", async () => {
    vi.stubGlobal("fetch", answer({ worldLevel: 2 }))
    await expect(api.progress("u")).resolves.toEqual({ classic: 1, letters: {} })
  })

  it("refuses a progress answer without a level", async () => {
    vi.stubGlobal("fetch", answer({ worldLevel: 0 }))
    await expect(api.progress("u")).rejects.toThrow("no classic level")
  })

  it("sends a finished level under the player's id", async () => {
    const fetch = answer({ nextLevel: 2 })
    vi.stubGlobal("fetch", fetch)
    await api.finishLevel("u", result)
    expect(fetch.mock.calls[0]).toEqual([
      "https://api.test/level",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ userId: "u", ...result }) }),
    ])
  })

  it("reads today's ladder and rank", async () => {
    const fetch = answer({
      level: 1,
      beginWord: "chat",
      endWord: "chef",
      wordLadder: ["chas"],
      stats: { dailyLevelsCompleted: 2, lastLevelRank: 0, globalRank: 4 },
    })
    vi.stubGlobal("fetch", fetch)
    await expect(api.daily("u", "FR")).resolves.toEqual({
      puzzle: { id: 0, beginWord: "chat", endWord: "chef", wordLadder: ["chas"] },
      stats: { completed: 2, todayRank: 0, globalRank: 4 },
    })
    expect(fetch.mock.calls[0]?.[0]).toBe(
      "https://api.test/level?userId=u&gameMode=LEVEL_OF_THE_DAY&locale=FR"
    )
  })

  it("reads an empty ladder as a day already finished", async () => {
    vi.stubGlobal("fetch", answer({ level: 1, beginWord: "", endWord: "", wordLadder: [] }))
    await expect(api.daily("u", "FR")).resolves.toEqual({ puzzle: null, stats: null })
  })

  it("reads the player's ranks and history", async () => {
    const entry = { level: 2, gameMode: "NORMAL", beginWord: "suit", endWord: "cuir", wordLadder: ["fuit", "fuir"], stars: 3, rank: 1 }
    const fetch = answer({ stats: { dailyLevelsCompleted: 1, lastLevelRank: 4, globalRank: 37 }, gameHistory: [entry] })
    vi.stubGlobal("fetch", fetch)
    await expect(api.profile("u")).resolves.toEqual({
      stats: { dailyLevelsCompleted: 1, lastLevelRank: 4, globalRank: 37 },
      history: [entry],
    })
    expect(fetch.mock.calls[0]?.[0]).toBe("https://api.test/profile?userId=u")
  })

  it("turns an error status into an ApiHttpError", async () => {
    vi.stubGlobal("fetch", answer({ error: "Invalid request payload" }, 400))
    await expect(api.finishLevel("u", result)).rejects.toMatchObject({ status: 400 })
  })
})
