import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography } from '../constants/theme';
import useFitTrack from '../hooks/useFitTrack';
import { calculateTotals, getLastSevenDays } from '../utils/calculations';

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours > 0 ? `${hours} sa ${minutes} dk` : `${minutes} dk`;
}

export default function StatsScreen() {
  const { activities, loading, error } = useFitTrack();
  const totals = calculateTotals(activities);
  const week = getLastSevenDays(activities);
  const maxDuration = Math.max(...week.map((day) => day.durationSeconds), 1);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.eyebrow}>KENDİ TEMPO VE İLERLEMEN</Text>
        <Text style={styles.heading}>İstatistikler</Text>
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <View style={styles.summaryGrid}>
          <View style={[styles.summaryCard, { backgroundColor: Colors.lavender }]}>
            <Text style={[styles.value, { color: Colors.deep }]}>{loading ? '—' : totals.count}</Text>
            <Text style={styles.label}>Aktivite</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: Colors.blueSurface }]}>
            <Text style={[styles.value, { color: Colors.accentBlue }]}>{loading ? '—' : totals.distanceKm.toFixed(1)}</Text>
            <Text style={styles.label}>Toplam km</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: Colors.tealSurface }]}>
            <Text style={[styles.value, { color: Colors.accentTeal }]}>{loading ? '—' : totals.steps.toLocaleString('tr-TR')}</Text>
            <Text style={styles.label}>Toplam adım</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: Colors.coralSurface }]}>
            <Text style={[styles.value, { color: Colors.accentCoral }]}>{loading ? '—' : formatDuration(totals.durationSeconds)}</Text>
            <Text style={styles.label}>Hareket süresi</Text>
          </View>
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Son 7 gün · hareket süresi</Text>
          {week.map((day) => {
            const percent = Math.round((day.durationSeconds / maxDuration) * 100);
            return (
              <View key={day.date.toISOString()} style={styles.barRow}>
                <Text style={styles.dayLabel}>{day.label}</Text>
                <View
                  accessibilityLabel={`${day.label}: ${formatDuration(day.durationSeconds)}`}
                  accessibilityRole="progressbar"
                  style={styles.track}
                >
                  <View style={[styles.fill, { width: `${percent}%` }]} />
                </View>
                <Text style={styles.barValue}>{formatDuration(day.durationSeconds)}</Text>
              </View>
            );
          })}
        </View>
        <Text style={styles.footnote}>
          İstatistikler tamamladığın ve hesabına kaydedilen aktivitelere göre hesaplanır.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: Colors.background, flex: 1 },
  container: { padding: 18, paddingBottom: 30 },
  eyebrow: { color: Colors.primary, fontFamily: Typography.bodyBold, fontSize: 10, letterSpacing: 1 },
  heading: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 22, marginTop: 4 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 17 },
  summaryCard: { borderRadius: 16, flexBasis: '47%', flexGrow: 1, minHeight: 84, justifyContent: 'center', padding: 13 },
  value: { color: Colors.deep, fontFamily: Typography.bodyBold, fontSize: 20 },
  label: { color: Colors.text, fontFamily: Typography.body, fontSize: 11, marginTop: 4 },
  chartCard: { backgroundColor: Colors.surfaceAlt, borderColor: Colors.border, borderRadius: 18, borderWidth: 1, marginTop: 16, padding: 15 },
  chartTitle: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 14, marginBottom: 14 },
  barRow: { alignItems: 'center', flexDirection: 'row', gap: 7, marginBottom: 12 },
  dayLabel: { color: Colors.muted, fontFamily: Typography.bodyBold, fontSize: 10, width: 31 },
  track: { backgroundColor: Colors.surface, borderRadius: 6, flex: 1, height: 11, overflow: 'hidden' },
  fill: { backgroundColor: Colors.accentTeal, borderRadius: 6, height: '100%' },
  barValue: { color: Colors.text, fontFamily: Typography.body, fontSize: 9, textAlign: 'right', width: 48 },
  footnote: { color: Colors.muted, fontFamily: Typography.body, fontSize: 10, lineHeight: 15, marginTop: 13 },
  error: { color: Colors.danger, fontFamily: Typography.body, fontSize: 11, marginTop: 10 },
});
