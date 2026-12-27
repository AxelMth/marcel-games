export {
  EARTHUNT_API_URL,
  createEartHuntApi,
  isCountryCodes,
  isHistoryEntry,
  isLevelResult,
  type EartHuntApi,
  type HistoryEntry,
  type LevelResult,
  type ServerProgress,
  type SpeedRunStanding,
} from "./api"
export {
  countries,
  getCountriesByCodes,
  getCountriesByContinent,
  getCountryName,
  getFlagEmoji,
  type Continent,
  type Country,
  type CountryLocale,
} from "./countries"
export { COUNTRY_DIFFICULTY_ORDER } from "./country-difficulty"
export {
  buildOfflineLevelParams,
  createGameConfig,
  createSpeedRunConfig,
  getContinentLevelId,
  getDailyLevelId,
  getMissingCountries,
  getProgressiveMissingCountries,
  getWorldLevelId,
  matchCountry,
  suggestCountries,
  normalizeCountryName,
  type GameConfig,
  type LevelConfig,
} from "./game-logic"
export { formatDuration } from "./duration"
export { getStars } from "./stars"
export { HINT_STEP_COSTS, judgeGuess, type GuessOutcome, type GuessVerdict } from "./guess"
export { t, tReplace, translations } from "./i18n"
