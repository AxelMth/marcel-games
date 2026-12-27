import {
  CATALOGUE,
  HINT_COSTS,
  classicLevelAt,
  dailyLevelIndexFor,
  getDefinition,
  getStars,
  hasDefinition,
  isLetterCount,
  letterLevelsFor,
  t,
  toBackendGameMode,
  toBackendLocale,
  utcDateString,
  type GameState,
  type LetterCount,
  type Level,
  type Locale,
  type TranslationKey,
} from "@marcel-games/wordclimb-core"
import { Redirect, useLocalSearchParams, useRouter } from "expo-router"
import { useEffect, useRef, useState, type ComponentRef } from "react"
import { ActivityIndicator, StyleSheet, Text, useWindowDimensions, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import {
  ChevronLeftIcon,
  CoinCounter,
  colors,
  fonts,
  GoldCoin,
  HintStack,
  InfoBubble,
  LevelComplete,
  MIN_TOUCH,
  PressableSurface,
  Toast,
  useFlash,
  type HintOption,
  type Point,
} from "@marcel-games/expo-ui"
import { Keyboard } from "@/components/keyboard"
import { Ladder } from "@/components/ladder"
import { daily } from "@/game/daily-store"
import { ladderLayout } from "@/game/layout"
import { bankLetterLevel } from "@/game/letters-store"
import { bankClassicLevel } from "@/game/progress-store"
import { reportLevel, whenFirstSynced } from "@/game/sync"
import { useGame } from "@/game/use-game"
import { useCoinsAd } from "@/game/ads"
import { earnCoinsForStars, loadWallet, useCoinBalance } from "@/game/wallet-store"
import { AD_REWARD_COINS } from "@marcel-games/game-sync"
import { brand } from "@/lib/brand"
import { deviceLocale } from "@/lib/locale"

/** Time for the last word's ripple to play before the level-complete screen covers it. */
const COMPLETE_DELAY_MS = 900

function parseLevelIndex(raw: string | string[] | undefined): number | null {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) return null
  return Number.parseInt(raw, 10)
}

function statusKey(state: GameState): TranslationKey {
  if (state.isComplete) return "completeLevel"
  switch (state.feedback) {
    case "correct":
      return "correct"
    case "wrong":
      return "wrong"
    case "already":
      return "alreadyFound"
    default:
      return "findTheWord"
  }
}

function wordsLeftLabel(state: GameState, locale: Locale): string {
  const left = state.level.wordLadder.length - state.currentWordIndex
  return `${left} ${t(locale, left === 1 ? "wordLeft" : "wordsLeft")}`
}

/**
 * Today's challenge. The puzzle is settled once, after the server has been
 * asked: a day already finished elsewhere must not be offered again, and the
 * store marks the day done the moment the last word is found, so reading it
 * again then would pull the ladder away from under the celebration.
 */
function DailyRoute({ locale }: { locale: Locale }) {
  const [settled, setSettled] = useState<{ level: Level | null; day: string } | null>(null)

  useEffect(() => {
    let left = false
    void whenFirstSynced().then(() => {
      if (left) return
      const today = daily.today()
      const day = utcDateString()
      // Without an answer from the server the game builds the puzzle itself; the
      // server derives the same one from the date.
      const levels = CATALOGUE[locale]
      const fallback = classicLevelAt(levels, dailyLevelIndexFor(day, levels.length))
      setSettled({ level: today?.done ? null : (today?.puzzle ?? fallback), day })
    })
    return () => {
      left = true
    }
  }, [locale])

  if (!settled) {
    return (
      <View style={styles.waiting}>
        <ActivityIndicator color={colors.ink} />
      </View>
    )
  }
  if (!settled.level) return <Redirect href="/" />
  return <Game level={settled.level} levelIndex={null} dailyDay={settled.day} locale={locale} />
}

export default function GameRoute() {
  const params = useLocalSearchParams<{ index?: string; daily?: string; letters?: string }>()
  const locale = deviceLocale()
  if (params.daily === "1") return <DailyRoute locale={locale} />

  const levelIndex = parseLevelIndex(params.index)
  if (levelIndex === null) return <Redirect href="/" />

  if (params.letters !== undefined) {
    const letters = Number(params.letters)
    const levels = isLetterCount(letters) ? letterLevelsFor(locale, letters) : null
    if (!isLetterCount(letters) || !levels) return <Redirect href="/" />
    return (
      <Game
        key={`${letters}-${levelIndex}`}
        level={classicLevelAt(levels, levelIndex)}
        levelIndex={levelIndex}
        letters={letters}
        locale={locale}
      />
    )
  }

  return (
    <Game
      key={`${locale}-${levelIndex}`}
      level={classicLevelAt(CATALOGUE[locale], levelIndex)}
      levelIndex={levelIndex}
      locale={locale}
    />
  )
}

interface GameProps {
  level: Level
  /** The level's place in its catalogue, or null for the daily challenge. */
  levelIndex: number | null
  /** The word length being played, when the level was picked by it. */
  letters?: LetterCount
  /** The UTC day the daily challenge was opened on. */
  dailyDay?: string
  locale: Locale
}

function Game({ level, levelIndex, letters, dailyDay, locale }: GameProps) {
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const router = useRouter()
  const [ladderHeight, setLadderHeight] = useState(0)
  const [hintsOpen, setHintsOpen] = useState(false)
  const [flash, showFlash, hideFlash] = useFlash()
  const coinsAd = useCoinsAd()
  const coins = useCoinBalance()
  // Coins won but still flying to the counter: the counter shows them only once they land.
  const [inFlight, setInFlight] = useState(0)
  const [reward, setReward] = useState<{ stars: number; coins: number } | null>(null)
  const [showComplete, setShowComplete] = useState(false)
  const [headerBottom, setHeaderBottom] = useState(0)
  const [coinTarget, setCoinTarget] = useState<Point | null>(null)
  const header = useRef<ComponentRef<typeof View>>(null)
  const counter = useRef<ComponentRef<typeof View>>(null)
  const today = daily.useToday()
  const { session, pressLetter, erase, hintDefinition, hintFullWord } = useGame(
    levelIndex === null ? "daily" : letters ? `letters-${letters}` : "classic",
    level,
    (finished) => {
      const earned = getStars(finished.attempts, level.wordLadder.length, finished.hintsUsed)
      const banked =
        levelIndex === null
          ? daily.markDone(dailyDay ?? "")
          : whenFirstSynced().then(() =>
              letters ? bankLetterLevel(letters, levelIndex) : bankClassicLevel(levelIndex)
            )
      void banked.then((firstTime) => {
        setReward({ stars: earned, coins: firstTime ? earned : 0 })
        if (!firstTime) return
        setInFlight(earned)
        // The wallet may still be loading right after launch; earning into a closed one would drop the coins.
        void loadWallet().then(() => earnCoinsForStars(earned))
        void reportLevel({
          attempts: finished.attempts,
          timeSpent: Math.max(0, Math.floor((Date.now() - finished.startTime) / 1000)),
          hintsUsed: finished.hintsUsed,
          gameMode: toBackendGameMode(finished.mode),
          locale: toBackendLocale(locale),
          beginWord: level.beginWord,
          endWord: level.endWord,
          wordLadder: level.wordLadder,
        })
      })
    }
  )
  const state = session.game

  const levelName = `${t(locale, "level")} ${(levelIndex ?? 0) + 1}`
  const title =
    levelIndex === null
      ? t(locale, "dailyChallenge")
      : letters
        ? t(locale, "lettersLevel").replace("{n}", String(letters)).replace("{level}", levelName)
        : levelName

  const layout = ladderLayout({
    width,
    height: ladderHeight,
    letters: level.beginWord.length,
    rows: level.wordLadder.length + 2,
  })
  const target = level.wordLadder[state.currentWordIndex]
  const showHints = hintsOpen && !state.isComplete

  // A hint that could not be paid for says so over the level; one that was bought closes the stack so its effect shows.
  const buy = (take: () => boolean, cost: number) => {
    if (take()) {
      setHintsOpen(false)
      return
    }
    showFlash({
      title: t(locale, "notEnoughCoins"),
      detail: t(locale, "hintCostsCoins").replace("{n}", String(cost)),
      action: coinsAd.ready
        ? {
            label: t(locale, "watchAdForCoins").replace("{n}", String(AD_REWARD_COINS)),
            onPress: () => {
              hideFlash()
              void coinsAd.watch()
            },
          }
        : undefined,
    })
  }
  const hintOptions: HintOption[] = [
    ...(hasDefinition(target, locale)
      ? [
          {
            key: "definition",
            label: t(locale, "definition"),
            cost: HINT_COSTS.definition,
            taken: session.hinted.definition,
            onPress: () => buy(hintDefinition, HINT_COSTS.definition),
          },
        ]
      : []),
    {
      key: "fullWord",
      label: t(locale, "fullWord"),
      cost: HINT_COSTS.fullWord,
      taken: session.hinted.fullWord,
      onPress: () => buy(hintFullWord, HINT_COSTS.fullWord),
    },
  ]

  useEffect(() => {
    if (!state.isComplete) return
    // Measured now rather than on layout: the header was laid out while the
    // screen was still sliding in, at a position the coins must not fly to.
    const timer = setTimeout(() => {
      measureHeader()
      setShowComplete(true)
    }, COMPLETE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [state.isComplete])

  const measureHeader = () => {
    header.current?.measureInWindow((_x, y, _w, h) => setHeaderBottom(y + h))
    counter.current?.measureInWindow((x, y, w, h) => setCoinTarget({ x: x + w / 2, y: y + h / 2 }))
  }
  const leave = () =>
    levelIndex === null
      ? router.back()
      : router.replace({ pathname: "/game", params: { index: String(levelIndex + 1), letters } })

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View ref={header} collapsable={false} onLayout={measureHeader} style={styles.header}>
        <PressableSurface
          onPress={() => router.back()}
          accessibilityLabel={t(locale, "backToMenu")}
          face={colors.surface}
          border={colors.line}
          radius={12}
          height={MIN_TOUCH}
          outerStyle={styles.back}
        >
          <ChevronLeftIcon size={20} color={colors.ink} />
        </PressableSurface>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <CoinCounter
          ref={counter}
          value={coins === null ? null : coins - inFlight}
          accessibilityLabel={`${coins ?? 0} ${t(locale, "coins")}`}
        />
      </View>

      <View
        style={styles.ladderArea}
        onLayout={(event) => setLadderHeight(event.nativeEvent.layout.height)}
      >
        {ladderHeight > 0 && (
          <Ladder
            session={session}
            layout={layout}
            viewportHeight={ladderHeight}
            locale={locale}
          />
        )}
        {session.hinted.definition && !state.isComplete && (
          <InfoBubble>
            <Text style={styles.definition}>{getDefinition(target, locale)}</Text>
          </InfoBubble>
        )}
        <Toast flash={flash} />
        {showHints && <HintStack options={hintOptions} coinsLabel={t(locale, "coins")} />}
      </View>

      <View style={styles.statusRow}>
        <View style={styles.statusText}>
          <Text accessibilityLiveRegion="polite" style={styles.status}>
            {t(locale, statusKey(state))}
          </Text>
          {!state.isComplete && (
            <Text style={styles.subStatus}>{wordsLeftLabel(state, locale)}</Text>
          )}
        </View>
        {!state.isComplete && (
          <PressableSurface
            onPress={() => setHintsOpen((open) => !open)}
            accessibilityLabel={t(locale, "hints")}
            face={hintsOpen ? brand.gold : brand.goldSoft}
            border={brand.gold}
            radius={12}
            height={MIN_TOUCH}
            style={[styles.next, styles.hintFace]}
          >
            <GoldCoin size={18} />
            <Text style={styles.hintToggleLabel}>{t(locale, "hints")}</Text>
          </PressableSurface>
        )}
      </View>

      <Keyboard
        locale={locale}
        onLetter={pressLetter}
        onErase={erase}
        disabled={state.isComplete}
        bottomInset={insets.bottom}
      />

      {showComplete && (
        <LevelComplete
          accent={brand.accent}
          accentInk={brand.accentDeep}
          title={t(locale, "wellDone")}
          subtitle={title}
          stars={reward?.stars ?? null}
          coins={reward?.coins ?? null}
          coinsLabel={(won) => (won === 1 ? t(locale, "coinWon") : `+${won} ${t(locale, "coinsWon")}`)}
          noCoinsLabel={t(locale, "alreadyWon")}
          coinTarget={coinTarget}
          onCoinLanded={() => setInFlight((left) => Math.max(0, left - 1))}
          top={headerBottom}
          bottom={insets.bottom}
          primaryLabel={t(locale, levelIndex === null ? "backToMenu" : "nextLevel")}
          onPrimary={leave}
          secondaryLabel={levelIndex === null ? undefined : t(locale, "backToMenu")}
          onSecondary={levelIndex === null ? undefined : () => router.back()}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  waiting: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ground,
  },
  screen: { flex: 1, backgroundColor: colors.ground },
  header: {
    height: 48,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  back: { width: MIN_TOUCH },
  title: { fontFamily: fonts.display, fontSize: 18, color: colors.ink },
  ladderArea: { flex: 1, position: "relative" },
  statusRow: {
    height: 56,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  statusText: { flexShrink: 1, gap: 2 },
  status: { fontFamily: fonts.display, fontSize: 17, color: colors.ink },
  subStatus: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  hintFace: { flexDirection: "row", gap: 8 },
  hintToggleLabel: { fontFamily: fonts.bodyBold, fontSize: 15, color: brand.goldInk },
  definition: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.inkSoft },
  next: { paddingHorizontal: 18 },
})
