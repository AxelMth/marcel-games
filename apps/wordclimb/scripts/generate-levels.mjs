/**
 * Generates the level catalogue for both languages.
 *
 * Replaces the two earlier per-locale scripts, which ran a BFS per candidate
 * pair and so had to stop after a couple of hundred puzzles. scripts/lib/
 * ladder-graph.mjs enumerates every ladder in one pass per word: 92 000 French
 * and 44 000 English ladders are reachable in well under a second. The limit is
 * now a product decision, not a compute one.
 *
 * Run: pnpm --filter @marcel-games/wordclimb generate:levels
 */

import { readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { selectSpread } from "./lib/ladder-graph.mjs"
import { randomFrom } from "./lib/seeded-random.mjs"
import { englishWords, flipSome, frenchWords, generate, undirectedKey } from "./lib/ladder-pool.mjs"

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(__dirname, "..", "lib", "data")

/**
 * 1500 puzzles is roughly four years at one a day, and costs ~120 KB in the
 * bundle. Shipping all 136 000 would add ~10 MB for content nobody reaches.
 */
const PER_LOCALE = 1500

/**
 * Seeds, fixed so a rebuild reproduces this exact catalogue. One per locale so
 * the two languages do not shuffle in lockstep, and one per decision so that
 * changing how ladders are picked does not also flip which ones are reversed.
 */
const SELECTION_SEED = { en: 0x5e1ec7, fr: 0x5e1ec8 }
const FLIP_SEED = { en: 0xf119, fr: 0xf11a }

function write(locale, ladders, curated = []) {
  const curatedKeys = new Set(curated.map(undirectedKey))
  const pool = ladders.filter((l) => !curatedKeys.has(undirectedKey(l)))
  const selected = selectSpread(pool, {
    limit: PER_LOCALE - curated.length,
    seed: SELECTION_SEED[locale],
  })

  // Curated levels keep their direction: cold→warm is the intended hook, and
  // warm→cold would read as a mistake. The dedup above is undirected, so
  // flipping after selection cannot resurrect a curated pair.
  const flipped = flipSome(selected, randomFrom(FLIP_SEED[locale]))

  const levels = [...curated, ...flipped].map((level, i) => ({
    id: i + 1,
    beginWord: level.beginWord,
    endWord: level.endWord,
    wordLadder: level.wordLadder,
  }))

  writeFileSync(
    join(DATA_DIR, `levels-${locale}.json`),
    JSON.stringify({ levels }, null, 2) + "\n"
  )

  const spread = {}
  for (const level of levels) {
    const key = level.wordLadder.length
    spread[key] = (spread[key] ?? 0) + 1
  }
  console.log(
    `${locale}: ${levels.length} retenus sur ${ladders.length} possibles — ` +
      `répartition ${JSON.stringify(spread)}`
  )
}

// The recognisable English openers (cold→warm, love→hate) make a better first
// impression than anything the enumeration picks, so they stay in front.
const curatedEn = JSON.parse(
  readFileSync(join(DATA_DIR, "levels-en.json"), "utf-8")
).levels.slice(0, 15)

write("en", generate(englishWords()), curatedEn)
write("fr", generate(frenchWords()))
