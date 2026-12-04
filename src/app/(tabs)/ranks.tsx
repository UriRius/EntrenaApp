import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { Text, useWindowDimensions, View } from 'react-native'

import { exerciseIsBodyweight, getExercise } from '@/catalog'
import { getProfile, listRoutines, setRows, trainedSessionTimes } from '@/db/queries'
import { timestamp, useData } from '@/hooks/useData'
import { t } from '@/i18n'
import { formatNumber, weekdayMin } from '@/lib/format'
import { groupsWorked, musclePoints, RANKS, rankFor, standings, type GroupStanding, type MuscleGroup, type RankKey } from '@/lib/ranks'
import { streak, type Streak } from '@/lib/streak'
import { colors, fontSize, radius, space } from '@/theme/tokens'
import { Body, Button, Card, EmptyState, Muted, Row, Screen, SectionLabel } from '@/ui'
import { BodyMap } from '@/ui/BodyMap'
import { RankBadge } from '@/ui/RankBadge'
import { firesText } from '@/ui/StreakBadge'

const rankName = (k: RankKey) => t(`rank.${k}` as const)
const muscleName = (g: MuscleGroup) => t(`muscle.${g}` as const)

export default function RanksScreen() {
  const { width } = useWindowDimensions()
  const { data } = useData(async d => {
    const profile = await getProfile(d)
    return {
      rows: await setRows(d, exerciseIsBodyweight),
      routines: await listRoutines(d),
      trainingDays: profile.trainingDays,
      trained: await trainedSessionTimes(d),
      loadedAt: timestamp(),
    }
  })

  if (!data) return <Screen>{null}</Screen>

  const points = musclePoints(data.rows, getExercise)
  const inRoutines = groupsWorked(
    data.routines.flatMap(r => r.exerciseIds),
    getExercise,
  )
  const list = standings(points, inRoutines)
  const st = streak(data.trained, data.trainingDays, data.loadedAt)
  const colorOf = (g: MuscleGroup) => {
    const r = rankFor(points.get(g) ?? 0)
    return r ? colors.rank[r.key].fill : colors.map.unranked
  }
  // Dues figures dins la targeta: amplada de pantalla − marges (pantalla + targeta) − espai entre elles.
  const figureW = Math.min(150, (Math.min(width, 520) - space[4] * 4 - space[4]) / 2)

  return (
    <Screen>
      <StreakCard st={st} />

      <SectionLabel>{t('ranks.map')}</SectionLabel>
      <Card style={{ paddingVertical: space[5] }}>
        <Row style={{ justifyContent: 'space-around', alignItems: 'flex-start' }} gap={space[4]}>
          <View style={{ alignItems: 'center', gap: space[2] }}>
            <Muted style={{ fontWeight: '700' }}>{t('ranks.front')}</Muted>
            <BodyMap side="front" width={figureW} colorOf={colorOf} />
          </View>
          <View style={{ alignItems: 'center', gap: space[2] }}>
            <Muted style={{ fontWeight: '700' }}>{t('ranks.back')}</Muted>
            <BodyMap side="back" width={figureW} colorOf={colorOf} />
          </View>
        </Row>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: space[3] }}>
          {RANKS.map(r => (
            <View key={r.key} style={{ width: '33.33%', alignItems: 'center', gap: 2 }}>
              <RankBadge rank={r.key} size={48} />
              <Text style={{ color: colors.rank[r.key].fill, fontWeight: '800', fontSize: fontSize.xs, letterSpacing: 0.8 }}>
                {rankName(r.key).toUpperCase()}
              </Text>
              <Muted style={{ fontSize: fontSize.xs }}>{r.min > 0 ? t('ranks.minPoints', { n: formatNumber(r.min) }) : t('ranks.firstSet')}</Muted>
            </View>
          ))}
        </View>
      </Card>

      <SectionLabel>{t('ranks.groups')}</SectionLabel>
      {list.length === 0 ? <EmptyState icon="body-outline" text={t('ranks.empty')} /> : null}
      {list.length > 0 ? (
        <Card style={{ gap: 0, paddingVertical: space[1] }}>
          {list.map((g, i) => (
            <GroupRow key={g.group} g={g} first={i === 0} />
          ))}
        </Card>
      ) : null}
      <Muted style={{ fontSize: fontSize.xs }}>{t('ranks.how')}</Muted>
    </Screen>
  )
}

function StreakCard({ st }: { st: Streak | null }) {
  if (!st) {
    return (
      <Card>
        <Row>
          <Ionicons name="flame-outline" size={36} color={colors.muted} />
          <Muted style={{ flex: 1 }}>{t('ranks.noDays')}</Muted>
        </Row>
        <Button icon="calendar-outline" label={t('ranks.setDays')} onPress={() => router.navigate('/profile')} />
      </Card>
    )
  }
  const lit = st.fires > 0
  const { thisWeek } = st
  return (
    <Card>
      <Row>
        <Ionicons name={lit ? 'flame' : 'flame-outline'} size={48} color={lit ? colors.fire : colors.muted} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: lit ? colors.fire : colors.muted, fontSize: fontSize.xxl, fontWeight: '900', fontVariant: ['tabular-nums'] }}>
            {firesText(st.fires)}
          </Text>
          <Muted>
            {st.weeks === 0 ? t('ranks.weeksZero') : st.weeks === 1 ? t('ranks.weeksOne') : t('ranks.weeks', { n: st.weeks })}
          </Muted>
        </View>
      </Row>

      <Row style={{ justifyContent: 'space-between', marginTop: space[2] }} gap={space[1]}>
        {thisWeek.days.map(d => (
          <View key={d.date} style={{ alignItems: 'center', gap: space[1], flex: 1 }}>
            <Text
              style={{
                color: d.today ? colors.heading : colors.muted,
                fontSize: fontSize.xs,
                fontWeight: d.today ? '800' : '600',
              }}
            >
              {weekdayMin(d.weekday)}
            </Text>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: radius.pill,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: d.trained ? colors.surface3 : 'transparent',
                borderWidth: d.planned || d.today ? 2 : 0,
                borderColor: d.trained ? colors.fire : d.today ? colors.heading : colors.lineStrong,
                borderStyle: d.planned || d.trained ? 'solid' : 'dashed',
              }}
            >
              {d.trained ? (
                <Ionicons name="flame" size={20} color={colors.fire} />
              ) : d.planned ? (
                <Ionicons name="barbell-outline" size={16} color={d.future || d.today ? colors.subtle : colors.faint} />
              ) : (
                <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.faint }} />
              )}
            </View>
          </View>
        ))}
      </Row>

      <Body style={{ color: thisWeek.complete ? colors.fire : colors.body, fontWeight: '700', marginTop: space[1] }}>
        {thisWeek.complete ? t('ranks.weekDone') : t('ranks.thisWeek', { done: thisWeek.trained, target: thisWeek.target })}
      </Body>
      <Muted style={{ fontSize: fontSize.xs }}>{t('ranks.best', { fires: firesText(st.best) })}</Muted>
      <Muted style={{ fontSize: fontSize.xs }}>{t('ranks.streakHow')}</Muted>
    </Card>
  )
}

function GroupRow({ g, first }: { g: GroupStanding; first: boolean }) {
  const r = g.rank
  const fill = r ? colors.rank[r.key].fill : colors.muted
  const next = r && r.nextMin != null ? RANKS[r.index + 1].key : null
  return (
    <Row style={{ paddingVertical: space[3], borderTopWidth: first ? 0 : 1, borderTopColor: colors.line }}>
      <RankBadge rank={r?.key ?? null} size={44} />
      <View style={{ flex: 1, gap: 4 }}>
        <Row style={{ justifyContent: 'space-between' }} gap={space[2]}>
          <Body style={{ color: colors.heading, fontWeight: '700' }}>{muscleName(g.group)}</Body>
          <Text style={{ color: fill, fontWeight: '800', fontSize: fontSize.sm }}>{r ? rankName(r.key) : t('ranks.unranked')}</Text>
        </Row>
        <View style={{ height: 6, borderRadius: radius.pill, backgroundColor: colors.surface3, overflow: 'hidden' }}>
          <View style={{ width: `${Math.round((r?.progress ?? 0) * 100)}%`, height: '100%', backgroundColor: fill }} />
        </View>
        <Muted style={{ fontSize: fontSize.xs }}>
          {r
            ? `${t('ranks.points', { n: formatNumber(g.points) })} · ${
                next ? t('ranks.toNext', { n: formatNumber(r.nextMin! - g.points), rank: rankName(next) }) : t('ranks.max')
              }`
            : t('ranks.unrankedHint')}
        </Muted>
      </View>
    </Row>
  )
}
