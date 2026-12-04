// 🔥 N a la capçalera de les pestanyes. Es recarrega cada cop que la pestanya torna a tenir el focus.
import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { Pressable, Text } from 'react-native'

import { getProfile, trainedSessionTimes } from '@/db/queries'
import { timestamp, useData } from '@/hooks/useData'
import { t } from '@/i18n'
import { streak } from '@/lib/streak'
import { colors, fontSize, space } from '@/theme/tokens'

/** "1 foc" / "7 focs" */
export function firesText(n: number): string {
  return n === 1 ? t('ranks.firesOne') : t('ranks.fires', { n })
}

export function StreakBadge() {
  const { data } = useData(async d => {
    const profile = await getProfile(d)
    return streak(await trainedSessionTimes(d), profile.trainingDays, timestamp())
  })
  const fires = data?.fires ?? 0
  const lit = fires > 0
  return (
    <Pressable
      onPress={() => router.navigate('/ranks')}
      accessibilityRole="button"
      accessibilityLabel={t('streak.a11y', { fires: firesText(fires) })}
      hitSlop={8}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        marginRight: space[4],
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Ionicons name={lit ? 'flame' : 'flame-outline'} size={24} color={lit ? colors.fire : colors.muted} />
      <Text
        style={{
          color: lit ? colors.fire : colors.muted,
          fontSize: fontSize.lg,
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
        }}
      >
        {fires}
      </Text>
    </Pressable>
  )
}
