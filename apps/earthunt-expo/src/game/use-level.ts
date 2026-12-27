import {
  getCountryName,
  getStars,
  HINT_STEP_COSTS,
  judgeGuess,
  type Country,
  type CountryLocale,
  type GameConfig,
  type GuessVerdict,
} from "@marcel-games/earthunt-core"
import { hapticError, hapticSuccess } from "@marcel-games/expo-ui"
import { useRef, useState } from "react"
import { payCoins } from "@/game/wallet-store"

/**
 * How much the hint has given away about the country it points at: nothing,
 * its first letter, where it is on the map, then its name. Each step is paid
 * in coins, and the steps come in that order.
 */
export type HintStep = 0 | 1 | 2 | 3

export interface LevelPlay {
  found: string[]
  attempts: number
  hintsUsed: number
  lastVerdict: GuessVerdict | null
  /** The first country still missing, which is the one hints describe. */
  hintTarget: Country | null
  hintStep: HintStep
  isComplete: boolean
  stars: number
  /** Epoch milliseconds. */
  startedAt: number
  guess: (input: string) => GuessVerdict
  /** False when the next step could not be paid for. */
  takeHint: () => boolean
  firstLetter: (locale: CountryLocale) => string
}

/** What a finished level is reported with. */
export interface LevelOutcome {
  attempts: number
  hintsUsed: number
  /** Seconds. */
  timeSpent: number
}

export function useLevel(
  config: GameConfig,
  onComplete: (outcome: LevelOutcome) => void
): LevelPlay {
  const [found, setFound] = useState<string[]>([])
  const [attempts, setAttempts] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [hintStep, setHintStep] = useState<HintStep>(0)
  // The step is read here, not from the rendered state: two taps within one
  // frame would otherwise both pay for the same step.
  const shownStep = useRef<HintStep>(0)
  const [lastVerdict, setLastVerdict] = useState<GuessVerdict | null>(null)
  const [startedAt] = useState(() => Date.now())

  const total = config.missingCountries.length
  const hintTarget =
    config.missingCountries.find((country) => !found.includes(country.code)) ?? null
  const isComplete = found.length === total

  const guess = (input: string) => {
    const verdict = judgeGuess(input, config, found)
    setAttempts(attempts + 1)
    setLastVerdict(verdict)

    if (verdict.outcome !== "correct" || !verdict.country) {
      hapticError()
      return verdict
    }

    hapticSuccess()
    const next = [...found, verdict.country.code]
    setFound(next)
    // The hint described this country; the next one starts untouched.
    if (verdict.country.code === hintTarget?.code) {
      shownStep.current = 0
      setHintStep(0)
    }
    if (next.length === total) {
      onComplete({
        attempts: attempts + 1,
        hintsUsed,
        timeSpent: Math.max(0, Math.floor((Date.now() - startedAt) / 1000)),
      })
    }
    return verdict
  }

  const takeHint = () => {
    const current = shownStep.current
    if (isComplete || current === 3) return true
    const next = (current + 1) as Exclude<HintStep, 0>
    if (!payCoins(HINT_STEP_COSTS[next])) return false
    shownStep.current = next
    setHintStep(next)
    setHintsUsed((used) => used + 1)
    return true
  }

  return {
    found,
    attempts,
    hintsUsed,
    lastVerdict,
    hintTarget,
    hintStep,
    isComplete,
    stars: getStars(attempts, total, hintsUsed),
    startedAt,
    guess,
    takeHint,
    firstLetter: (locale) => (hintTarget ? getCountryName(hintTarget, locale)[0] : ""),
  }
}
