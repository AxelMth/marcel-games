/** The words puzzles are drawn from, and the ladders they make. */

import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { allLadders, buildGraph } from "./ladder-graph.mjs"
import { wordKey } from "./word-key.mjs"

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(__dirname, "..", "..", "lib", "data")
const SOURCE_DIR = join(__dirname, "..", "..", "data-sources")

const MIN_RUNGS = 2
const MAX_RUNGS = 5
const MIN_LEN = 4
const MAX_LEN = 6

/**
 * A player should not be asked for a word they have never met. The French
 * dictionary carries these register markers inside the definition text, so no
 * extra frequency list is needed.
 */
const REJECTED_MARKERS = [
  "(Vieilli)",
  "(Désuet)",
  "(Desuet)",
  "(Archaïsme)",
  "(Archaisme)",
  "(Rare)",
  "(Argot)",
  "(Vulgaire)",
  "(Familier)",
  "(Injurieux)",
  "(Péjoratif)",
]

/**
 * Words Wiktionary defines, keyed accent-blind so the rung "cles" matches the
 * entry "clés".
 *
 * This is the abbreviation filter, and it works because of what it rejects by
 * construction. The French source is a scrape, and a quarter of its short
 * entries are "word not found" pages whose body lists near-spellings instead of
 * a definition — that is how MLLE, an abbreviation nobody can be asked to
 * guess, became a playable rung. Those pages carry no register marker, so
 * REJECTED_MARKERS never saw them.
 *
 * Rejecting on the scrape's own "not found" wording would take 658 legitimate
 * words with it (inflected forms the site has no page for). Requiring a real
 * Wiktionary entry instead removes 28 French words, and they are exactly the
 * ones that do not belong: mlle, anglicisms (back, line, sine, world),
 * latinisms (casus, facto, priori), and proper nouns (juan, xavier, airbus).
 * No hand-maintained blocklist needed.
 */
function definedWords(file) {
  const entries = JSON.parse(readFileSync(join(SOURCE_DIR, file), "utf-8"))
  return new Set(entries.map(({ word }) => wordKey(word)))
}

export function frenchWords() {
  const dictionary = JSON.parse(
    readFileSync(join(SOURCE_DIR, "fr-dictionary.json"), "utf-8")
  )
  const defined = definedWords("fr-definitions.json")
  return dictionary
    .filter(
      ({ word, definition }) =>
        /^[a-z]+$/.test(word) &&
        word.length >= MIN_LEN &&
        word.length <= MAX_LEN &&
        !REJECTED_MARKERS.some((marker) => definition.includes(marker)) &&
        defined.has(wordKey(word))
    )
    .map(({ word }) => word)
}

export function englishWords() {
  // No English dictionary is vendored; words-en.json is the curated list the
  // original puzzles were drawn from. It is small but every word is common.
  // The definition filter drops nothing from it today — it is here so a later
  // widening of the list cannot quietly reintroduce unguessable rungs.
  const defined = definedWords("en-definitions.json")
  return JSON.parse(readFileSync(join(DATA_DIR, "words-en.json"), "utf-8"))
    .map((word) => word.toLowerCase())
    .filter(
      (word) =>
        word.length >= MIN_LEN &&
        word.length <= MAX_LEN &&
        defined.has(wordKey(word))
    )
}

export function generate(words) {
  const byLength = new Map()
  for (const word of new Set(words)) {
    const list = byLength.get(word.length) ?? []
    list.push(word)
    byLength.set(word.length, list)
  }

  const ladders = []
  for (const [, list] of [...byLength].sort(([a], [b]) => a - b)) {
    if (list.length < 10) continue
    ladders.push(...allLadders(buildGraph(list.sort()), MIN_RUNGS, MAX_RUNGS))
  }
  return ladders
}

/**
 * A ladder read backwards is the same puzzle: every step still changes one
 * letter. Reversing half of them is what breaks the last alphabetical tell.
 *
 * The enumeration only ever emits a pair when the neighbour sorts after the
 * start, so beginWord came before endWord in the alphabet every single time —
 * 0 of 1312 French levels ran the other way. Nothing in the game says so, but
 * a player who noticed would know which end of the dictionary to aim for.
 */
export function flipSome(ladders, random) {
  return ladders.map((ladder) =>
    random() < 0.5
      ? {
          beginWord: ladder.endWord,
          endWord: ladder.beginWord,
          wordLadder: [...ladder.wordLadder].reverse(),
        }
      : ladder
  )
}

/**
 * What makes two ladders the same puzzle, whichever way round they are read.
 *
 * Sorted rather than taken as written, because half the catalogue is reversed
 * below. Eight of the fifteen curated English levels already run the other way
 * (love→hate, soft→hard, west→east…) while the enumeration only ever emits a
 * pair in alphabetical order, so a directed key never matched them: their
 * reverses sat in the pool, and whether the catalogue shipped the same puzzle
 * twice came down to the seed.
 */
export function undirectedKey(ladder) {
  return [ladder.beginWord, ladder.endWord].sort().join("|")
}
