import {
  ChevronDownIcon,
  MIN_TOUCH,
  PressableSurface,
  colors,
  fonts,
  type Flash,
} from "@marcel-games/expo-ui"
import {
  LETTER_COUNTS,
  LETTER_UNLOCKS,
  letterLevelsFor,
  levelsToUnlock,
  t,
  type LetterCount,
  type Locale,
} from "@marcel-games/wordclimb-core"
import { useRouter } from "expo-router"
import { useState } from "react"
import { StyleSheet, Text, View } from "react-native"
import Animated, { FadeInUp, LinearTransition } from "react-native-reanimated"
import { buyLetters, useLetters } from "@/game/letters-store"
import { brand } from "@/lib/brand"

interface PlayMenuProps {
  locale: Locale
  classicFinished: number
  onFlash: (flash: Flash) => void
  onFlashDone: () => void
}

/**
 * The play button. It unfolds the ways to play as chips on its own face; where
 * the classic levels are the only way, it starts them straight away.
 */
export function PlayMenu({ locale, classicFinished, onFlash, onFlashDone }: PlayMenuProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const progress = useLetters()
  const available = LETTER_COUNTS.filter((letters) => letterLevelsFor(locale, letters))
  const hasMenu = progress !== null && available.length > 0
  const classicLevel = `${t(locale, "level")} ${classicFinished + 1}`

  const playClassic = () =>
    router.push({ pathname: "/game", params: { index: String(classicFinished) } })

  const playLetters = (letters: LetterCount) =>
    router.push({
      pathname: "/game",
      params: { letters: String(letters), index: String(progress?.finished[letters] ?? 0) },
    })

  const remainingLabel = (remaining: number) =>
    remaining === 1 ? t(locale, "levelToGo") : t(locale, "levelsToGo").replace("{n}", String(remaining))

  const offerUnlock = (letters: LetterCount, remaining: number) => {
    const price = String(LETTER_UNLOCKS[letters].coins)
    onFlash({
      tone: "offer",
      title: remainingLabel(remaining),
      detail: t(locale, "unlockDetail"),
      action: {
        label: t(locale, "unlockFor").replace("{n}", price),
        onPress: () => {
          if (buyLetters(letters)) {
            onFlashDone()
            return
          }
          onFlash({
            title: t(locale, "notEnoughCoins"),
            detail: t(locale, "unlockCosts").replace("{n}", price),
          })
        },
      },
    })
  }

  return (
    <Animated.View layout={LinearTransition.duration(180)} style={styles.menu}>
      <PressableSurface
        onPress={hasMenu ? () => setOpen(!open) : playClassic}
        accessibilityLabel={hasMenu ? t(locale, "play") : `${t(locale, "play")}, ${classicLevel}`}
        expanded={hasMenu ? open : undefined}
        face={brand.accent}
        radius={14}
        height={64}
        style={styles.header}
      >
        <Text style={styles.title}>{t(locale, "play")}</Text>
        {hasMenu ? (
          <View style={open && styles.chevronOpen}>
            <ChevronDownIcon color={colors.surface} />
          </View>
        ) : (
          <Text style={styles.level}>{classicLevel}</Text>
        )}
      </PressableSurface>

      {hasMenu && open && (
        <Animated.View entering={FadeInUp.duration(180)} style={styles.options}>
          <PressableSurface
            onPress={playClassic}
            accessibilityLabel={`${t(locale, "resume")}, ${classicLevel}`}
            face={colors.surface}
            radius={12}
            height={MIN_TOUCH}
            style={styles.resume}
          >
            <Text style={styles.name}>{t(locale, "resume")}</Text>
            <Text style={styles.note}>{classicLevel}</Text>
          </PressableSurface>
          <View style={styles.row}>
            {available.map((letters) => {
              const remaining = levelsToUnlock(letters, progress, classicFinished)
              const locked = remaining > 0
              const name = t(locale, "lettersN").replace("{n}", String(letters))
              const note = locked
                ? remainingLabel(remaining)
                : `${t(locale, "level")} ${(progress.finished[letters] ?? 0) + 1}`
              return (
                <PressableSurface
                  key={letters}
                  onPress={() => (locked ? offerUnlock(letters, remaining) : playLetters(letters))}
                  accessibilityLabel={
                    locked ? `${name}, ${t(locale, "lettersLocked")}, ${note}` : `${name}, ${note}`
                  }
                  face={locked ? brand.accentDeep : colors.surface}
                  radius={12}
                  height={MIN_TOUCH + 12}
                  outerStyle={styles.chip}
                  style={styles.chipContent}
                >
                  <Text style={[styles.name, locked && styles.lockedText]}>{name}</Text>
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={[styles.note, locked && styles.lockedText]}
                  >
                    {locked ? t(locale, "levelsToGoShort").replace("{n}", String(remaining)) : note}
                  </Text>
                </PressableSurface>
              )
            })}
          </View>
        </Animated.View>
      )}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  menu: { borderRadius: 14, backgroundColor: brand.accent, overflow: "hidden" },
  header: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 22 },
  title: { fontFamily: fonts.display, fontSize: 22, color: colors.surface },
  level: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.surface },
  chevronOpen: { transform: [{ rotate: "180deg" }] },
  options: { gap: 8, paddingHorizontal: 12, paddingBottom: 12 },
  resume: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 14 },
  row: { flexDirection: "row", gap: 8 },
  chip: { flex: 1 },
  chipContent: { gap: 2, paddingHorizontal: 6 },
  name: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  note: { fontFamily: fonts.body, fontSize: 12, color: brand.accentDeep },
  lockedText: { color: colors.surface },
})
