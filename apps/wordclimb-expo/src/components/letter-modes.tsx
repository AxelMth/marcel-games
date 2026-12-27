import { MIN_TOUCH, PressableSurface, colors, fonts, type Flash } from "@marcel-games/expo-ui"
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
import { StyleSheet, Text, View } from "react-native"
import { buyLetters, useLetters } from "@/game/letters-store"
import { brand } from "@/lib/brand"

interface LetterModesProps {
  locale: Locale
  classicFinished: number
  onFlash: (flash: Flash) => void
  onFlashDone: () => void
}

/** One tile per word length: open ones start their next level, locked ones say what opens them. */
export function LetterModes({ locale, classicFinished, onFlash, onFlashDone }: LetterModesProps) {
  const router = useRouter()
  const progress = useLetters()
  const available = LETTER_COUNTS.filter((letters) => letterLevelsFor(locale, letters))
  if (!progress || available.length === 0) return null

  const play = (letters: LetterCount) =>
    router.push({
      pathname: "/game",
      params: { letters: String(letters), index: String(progress.finished[letters] ?? 0) },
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
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>
        {t(locale, "lettersSection")}
      </Text>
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
              onPress={() => (locked ? offerUnlock(letters, remaining) : play(letters))}
              accessibilityLabel={
                locked ? `${name}, ${t(locale, "lettersLocked")}, ${note}` : `${name}, ${note}`
              }
              face={locked ? colors.tray : colors.surface}
              border={locked ? colors.line : brand.accent}
              radius={14}
              height={MIN_TOUCH + 20}
              outerStyle={styles.tile}
              style={styles.tileContent}
            >
              <Text style={[styles.name, locked && styles.lockedText]}>{name}</Text>
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.note, locked && styles.lockedText]}>
                {locked ? t(locale, "levelsToGoShort").replace("{n}", String(remaining)) : note}
              </Text>
            </PressableSurface>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  heading: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.muted },
  row: { flexDirection: "row", gap: 10 },
  tile: { flex: 1 },
  tileContent: { gap: 2, paddingHorizontal: 6 },
  name: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.ink },
  note: { fontFamily: fonts.body, fontSize: 12, color: brand.accentDeep },
  lockedText: { color: colors.muted },
})
