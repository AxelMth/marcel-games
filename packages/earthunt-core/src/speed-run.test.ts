import { describe, expect, it } from "vitest"
import { countries } from "./countries"
import { formatDuration } from "./duration"
import { createSpeedRunConfig } from "./game-logic"
import { judgeGuess } from "./guess"

describe("createSpeedRunConfig", () => {
  it("asks for every country once, Antarctica aside", () => {
    const codes = createSpeedRunConfig().missingCountries.map((country) => country.code)
    const expected = countries.map((country) => country.code).filter((code) => code !== "ATA")
    expect([...codes].sort()).toEqual([...expected].sort())
  })

  it("can be finished by typing every name, in either language", () => {
    const config = createSpeedRunConfig()
    for (const name of ["nameFr", "nameEn"] as const) {
      const found: string[] = []
      for (const country of config.missingCountries) {
        const verdict = judgeGuess(country[name], config, found)
        expect(verdict).toEqual({ outcome: "correct", country })
        found.push(country.code)
      }
    }
  })
})

describe("formatDuration", () => {
  it.each([
    [0, "0:00"],
    [187, "3:07"],
    [3729, "1:02:09"],
  ])("writes %i seconds as %s", (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected)
  })
})
