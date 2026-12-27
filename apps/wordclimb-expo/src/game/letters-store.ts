import {
  LETTER_COUNTS,
  LETTER_UNLOCKS,
  isLetterCount,
  type LetterCount,
  type LettersProgress,
} from "@marcel-games/wordclimb-core"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useSyncExternalStore } from "react"
import { payCoins } from "@/game/wallet-store"

const STORAGE_KEY = "wordclimb-letters-progress"

/** Null until the stored progress has been read: nothing is banked or bought before, or it would be overwritten. */
let state: LettersProgress | null = null
let loading: Promise<void> | null = null
const listeners = new Set<() => void>()

function publish(next: LettersProgress): void {
  state = next
  for (const listener of listeners) listener()
}

function parse(stored: string | null): LettersProgress {
  if (stored === null) return { finished: {}, bought: [] }
  const data: unknown = JSON.parse(stored)
  if (
    typeof data !== "object" ||
    data === null ||
    !("finished" in data) ||
    !("bought" in data) ||
    typeof data.finished !== "object" ||
    data.finished === null ||
    !Object.values(data.finished).every((count) => Number.isInteger(count) && count >= 0) ||
    !Array.isArray(data.bought) ||
    !data.bought.every(isLetterCount)
  ) {
    throw new Error(`Stored letters progress is not a progress record: ${stored}`)
  }
  return { finished: data.finished, bought: data.bought }
}

async function save(next: LettersProgress): Promise<void> {
  publish(next)
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch (error) {
    console.error("Could not save the letters progress", error)
  }
}

export function loadLetters(): Promise<void> {
  loading ??= AsyncStorage.getItem(STORAGE_KEY)
    .then((stored) => publish(parse(stored)))
    .catch((error: unknown) => {
      console.error("Could not read the letters progress", error)
      loading = null
    })
  return loading
}

/** Banks a finished level; false when it was already, so its reward is only paid once. */
export async function bankLetterLevel(letters: LetterCount, levelIndex: number): Promise<boolean> {
  await loadLetters()
  if (!state || levelIndex < (state.finished[letters] ?? 0)) return false
  await save({ ...state, finished: { ...state.finished, [letters]: levelIndex + 1 } })
  return true
}

/** Opens a word length with coins. False when they could not be paid. */
export function buyLetters(letters: LetterCount): boolean {
  if (!state) return false
  if (state.bought.includes(letters)) return true
  if (!payCoins(LETTER_UNLOCKS[letters].coins)) return false
  void save({ ...state, bought: [...state.bought, letters] })
  return true
}

/** Takes the server's counts where they are ahead of this device, as after a reinstall. */
export async function adoptServerLetters(server: LettersProgress["finished"]): Promise<void> {
  await loadLetters()
  if (!state) return
  const { finished } = state
  const ahead = LETTER_COUNTS.filter((letters) => (server[letters] ?? 0) > (finished[letters] ?? 0))
  if (ahead.length === 0) return
  const adopted = Object.fromEntries(ahead.map((letters) => [letters, server[letters]]))
  await save({ ...state, finished: { ...finished, ...adopted } })
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = (): LettersProgress | null => state

export function useLetters(): LettersProgress | null {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
