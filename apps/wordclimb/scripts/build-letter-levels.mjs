/**
 * Builds the levels played by word length. They are drawn from the ladders the
 * classic catalogue left out, so no player meets the same puzzle in both.
 *
 * French only: the English word list holds nothing but four-letter words, which
 * leaves no length to choose from.
 *
 * Run after build:catalogue, and before build:definitions:
 * pnpm --filter @marcel-games/wordclimb build:letter-levels
 */

import { readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { selectSpread } from "./lib/ladder-graph.mjs"
import { flipSome, frenchWords, generate, undirectedKey } from "./lib/ladder-pool.mjs"
import { randomFrom } from "./lib/seeded-random.mjs"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..")
const CATALOGUE = join(ROOT, "server/wordclimb/internal/constants/catalogue.json")
const OUTPUT = join(ROOT, "packages/wordclimb-core/src/letter-levels.json")

const LETTER_COUNTS = [4, 5, 6]
const MAX_PER_LENGTH = 300
const MIN_PER_LENGTH = 250
const SEED = 0x1e77e2

const classic = new Set(JSON.parse(readFileSync(CATALOGUE, "utf-8")).fr.map(undirectedKey))
const pool = generate(frenchWords()).filter((ladder) => !classic.has(undirectedKey(ladder)))

const sections = LETTER_COUNTS.map((letters) => {
  const candidates = pool.filter((ladder) => ladder.beginWord.length === letters)
  const picked = selectSpread(candidates, { limit: MAX_PER_LENGTH, seed: SEED + letters })
  if (picked.length < MIN_PER_LENGTH) {
    throw new Error(`Only ${picked.length} ladders of ${letters} letters, expected at least ${MIN_PER_LENGTH}`)
  }
  const levels = flipSome(picked, randomFrom(SEED - letters)).map((ladder, index) => ({
    id: index + 1,
    beginWord: ladder.beginWord,
    endWord: ladder.endWord,
    wordLadder: ladder.wordLadder,
  }))
  console.log(`${letters} letters: ${levels.length} kept out of ${candidates.length}`)
  // One level per line keeps the file small and its diffs readable.
  return `"${letters}": [\n${levels.map((level) => JSON.stringify(level)).join(",\n")}\n]`
})

writeFileSync(OUTPUT, `{ "fr": {\n${sections.join(",\n")}\n} }\n`)
