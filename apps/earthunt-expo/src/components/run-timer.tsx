import { formatDuration } from "@marcel-games/earthunt-core"
import { useEffect, useState } from "react"
import { Text, type StyleProp, type TextStyle } from "react-native"

const TICK_MS = 250

/** The running clock. It ticks on its own, so the map is not drawn again with it. */
export function RunTimer({ startedAt, style }: { startedAt: number; style?: StyleProp<TextStyle> }) {
  const [now, setNow] = useState(startedAt)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS)
    return () => clearInterval(timer)
  }, [])
  return <Text style={style}>{formatDuration(Math.max(0, Math.floor((now - startedAt) / 1000)))}</Text>
}
