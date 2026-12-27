import { Inter_500Medium, Inter_600SemiBold } from "@expo-google-fonts/inter"
import { Outfit_600SemiBold } from "@expo-google-fonts/outfit"
import { useFonts } from "expo-font"
import { Stack } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import { StatusBar } from "expo-status-bar"
import { useEffect } from "react"
import { AppState, StyleSheet } from "react-native"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { daily } from "@/game/daily-store"
import { loadLetters } from "@/game/letters-store"
import { loadProgress } from "@/game/progress-store"
import { syncWithServer, whenFirstSynced } from "@/game/sync"
import { loadWallet } from "@/game/wallet-store"
import { colors, startAds } from "@marcel-games/expo-ui"

void SplashScreen.preventAutoHideAsync()
void loadProgress()
void loadLetters()
void daily.load()
void loadWallet()
void whenFirstSynced()

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_500Medium,
    Inter_600SemiBold,
    Outfit_600SemiBold,
  })
  const settled = fontsLoaded || fontError !== null

  useEffect(() => {
    if (fontError) console.error("Game fonts failed to load", fontError)
    // The consent form needs the app on screen: shown under the splash, it and every ad after it present invisibly.
    if (settled) void SplashScreen.hideAsync().then(startAds)
  }, [fontError, settled])

  // The day may have turned, or the daily been played elsewhere, while the app was away.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return
      daily.refresh()
      void syncWithServer()
    })
    return () => subscription.remove()
  }, [])

  // Rendering before the fonts settle would flash the system font and reflow every tile.
  if (!settled) return null

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.ground },
        }}
      />
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
})
