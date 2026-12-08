import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MapView, { Marker, Polyline } from 'react-native-maps';
import PrimaryButton from '../components/PrimaryButton';
import { Colors, Typography } from '../constants/theme';
import { useDemoUser } from '../context/DemoContext';
import { addActivity } from '../services/localDataService';
import useWorkout from '../hooks/useWorkout';

const TYPES = [
  { key: 'walking', label: 'Yürüyüş' },
  { key: 'running', label: 'Koşu' },
  { key: 'cycling', label: 'Bisiklet' },
];

function formatDuration(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':');
}

export default function ActivityScreen() {
  const router = useRouter();
  const { user } = useDemoUser();
  const workout = useWorkout();
  const [saving, setSaving] = useState(false);
  const [pendingSession, setPendingSession] = useState(null);

  const saveSession = async (session) => {
    setSaving(true);
    try {
      await addActivity(user.uid, session);
      setPendingSession(null);
      Alert.alert('Aktivite kaydedildi', 'Güzel iş! Aktivite bu cihaza eklendi.', [
        { text: 'Tamam', onPress: () => router.back() },
      ]);
    } catch (error) {
      setPendingSession(session);
      Alert.alert(
        'Kayıt tamamlanamadı',
        `Aktivite henüz hesabına kaydedilmedi. Bağlantını kontrol edip yeniden deneyebilirsin. ${error.message}`
      );
    } finally {
      setSaving(false);
    }
  };

  const finishSession = () => {
    const session = workout.finish();
    if (session.durationSeconds < 1) {
      Alert.alert('Aktivite çok kısa', 'Kaydetmeden önce en az bir saniye takip et.');
      return;
    }
    setPendingSession(session);
    saveSession(session);
  };

  const activityLabel =
    TYPES.find((item) => item.key === workout.activityType)?.label || 'Aktivite';
  const isActive = workout.status !== 'idle';
  const lastRoutePoint = workout.route[workout.route.length - 1];
  const routeRegion = lastRoutePoint
    ? {
        ...lastRoutePoint,
        latitudeDelta: 0.012,
        longitudeDelta: 0.012,
      }
    : undefined;

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>HER HAREKET SAYILIR</Text>
        <Text style={styles.heading}>Kendi ritminde ilerle</Text>
        <Text style={styles.intro}>
          Aktiviteyi başlatınca süre işlemeye başlar. GPS ve adım sensörü izin ister; ikisi olmadan da süreyi takip edebilirsin.
        </Text>

        <View style={styles.typeRow}>
          {TYPES.map((type) => {
            const selected = workout.activityType === type.key;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                disabled={isActive || saving}
                key={type.key}
                onPress={() => workout.setActivityType(type.key)}
                style={[styles.typeChip, selected && styles.selectedType, isActive && styles.disabled]}
              >
                <Text style={[styles.typeText, selected && styles.selectedTypeText]}>{type.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.timerCard}>
          <Text style={styles.timerCaption}>{isActive ? 'AKTİVİTE SÜRÜYOR' : 'HAZIR OLDUĞUNDA BAŞLA'}</Text>
          <Text style={styles.timer}>{formatDuration(workout.elapsedSeconds)}</Text>
          <Text style={styles.selectedLabel}>{activityLabel}</Text>
        </View>

        <View style={styles.metricsRow}>
          <View style={[styles.metric, { backgroundColor: Colors.lavender }]}>
            <Text style={styles.metricValue}>{workout.pedometerAvailable ? workout.steps : '—'}</Text>
            <Text style={styles.metricLabel}>Adım</Text>
          </View>
          <View style={[styles.metric, { backgroundColor: Colors.blue }]}>
            <Text style={styles.metricValue}>{workout.distanceKm.toFixed(2)}</Text>
            <Text style={styles.metricLabel}>Kilometre</Text>
          </View>
          <View style={[styles.metric, { backgroundColor: Colors.rose }]}>
            <Text style={styles.metricValue}>{workout.route.length}</Text>
            <Text style={styles.metricLabel}>GPS noktası</Text>
          </View>
        </View>

        {workout.route.length > 0 ? (
          <View style={styles.mapCard}>
            <Text style={styles.mapTitle}>Canlı rota</Text>
            <MapView
              accessibilityLabel="Aktivite GPS rotası"
              initialRegion={routeRegion}
              region={routeRegion}
              rotateEnabled={false}
              style={styles.map}
              toolbarEnabled={false}
            >
              <Marker coordinate={workout.route[0]} title="Başlangıç" />
              {workout.route.length > 1 && (
                <>
                  <Polyline coordinates={workout.route} strokeColor={Colors.primary} strokeWidth={4} />
                  <Marker coordinate={lastRoutePoint} title="Mevcut konum" pinColor={Colors.success} />
                </>
              )}
            </MapView>
          </View>
        ) : null}

        {isActive && !workout.pedometerAvailable && (
          <View style={styles.manualSteps}>
            <Text style={styles.fieldLabel}>Adım sayısı (isteğe bağlı)</Text>
            <TextInput
              accessibilityLabel="Elle girilen adım sayısı"
              keyboardType="number-pad"
              onChangeText={(text) => workout.setManualSteps(text.replace(/[^\d]/g, ''))}
              placeholder="0"
              placeholderTextColor={Colors.muted}
              style={styles.input}
              value={workout.manualSteps}
            />
          </View>
        )}

        {workout.permissionMessage ? (
          <Text accessibilityRole="alert" style={styles.notice}>{workout.permissionMessage}</Text>
        ) : null}
        {workout.sensorError ? (
          <Text accessibilityRole="alert" style={styles.error}>{workout.sensorError}</Text>
        ) : null}

        {pendingSession ? (
          <View style={styles.retryCard}>
            <Text style={styles.retryText}>Aktivite kaydı bekliyor. İnternet bağlantını kontrol et.</Text>
            <PrimaryButton
              disabled={saving}
              onPress={() => saveSession(pendingSession)}
              title={saving ? 'Kaydediliyor…' : 'Kaydı yeniden dene'}
            />
          </View>
        ) : (
          <View style={styles.actions}>
            {workout.status === 'idle' ? (
              <PrimaryButton disabled={saving} onPress={workout.start} title="Aktiviteyi başlat" />
            ) : (
              <>
                <PrimaryButton
                  disabled={saving}
                  onPress={workout.status === 'running' ? workout.pause : workout.resume}
                  title={workout.status === 'running' ? 'Duraklat' : 'Devam et'}
                  variant="secondary"
                />
                <PrimaryButton disabled={saving} onPress={finishSession} title="Bitir ve kaydet" />
              </>
            )}
          </View>
        )}

        <Text style={styles.privacy}>
          Konum yalnızca aktivite sırasında kullanılır ve rotan özel hesabında saklanır.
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
  intro: { color: Colors.muted, fontFamily: Typography.body, fontSize: 12, lineHeight: 18, marginTop: 5 },
  typeRow: { flexDirection: 'row', gap: 8, marginTop: 20 },
  typeChip: { alignItems: 'center', backgroundColor: Colors.surfaceAlt, borderColor: Colors.border, borderRadius: 14, borderWidth: 1, flex: 1, justifyContent: 'center', minHeight: 44, paddingHorizontal: 6 },
  selectedType: { backgroundColor: Colors.deep, borderColor: Colors.deep },
  typeText: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 11 },
  selectedTypeText: { color: Colors.surfaceAlt },
  disabled: { opacity: 0.75 },
  timerCard: { alignItems: 'center', backgroundColor: Colors.deep, borderRadius: 24, marginTop: 18, padding: 23 },
  timerCaption: { color: Colors.lavender, fontFamily: Typography.bodyBold, fontSize: 10, letterSpacing: 1 },
  timer: { color: Colors.surfaceAlt, fontFamily: Typography.bodyBold, fontSize: 42, fontVariant: ['tabular-nums'], marginTop: 4 },
  selectedLabel: { color: Colors.lavender, fontFamily: Typography.body, fontSize: 12, marginTop: 2 },
  metricsRow: { flexDirection: 'row', gap: 9, marginTop: 14 },
  metric: { alignItems: 'center', borderRadius: 15, flex: 1, justifyContent: 'center', minHeight: 72, padding: 7 },
  metricValue: { color: Colors.deep, fontFamily: Typography.bodyBold, fontSize: 17 },
  metricLabel: { color: Colors.text, fontFamily: Typography.body, fontSize: 10, marginTop: 2 },
  mapCard: { backgroundColor: Colors.surfaceAlt, borderColor: Colors.border, borderRadius: 16, borderWidth: 1, marginTop: 14, overflow: 'hidden', padding: 10 },
  mapTitle: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 12, marginBottom: 8 },
  map: { borderRadius: 12, height: 220, width: '100%' },
  manualSteps: { marginTop: 16 },
  fieldLabel: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 12, marginBottom: 6 },
  input: { backgroundColor: Colors.surfaceAlt, borderColor: Colors.border, borderRadius: 13, borderWidth: 1, color: Colors.text, fontFamily: Typography.body, minHeight: 48, paddingHorizontal: 13 },
  notice: { backgroundColor: Colors.peach, borderRadius: 12, color: Colors.deep, fontFamily: Typography.body, fontSize: 11, lineHeight: 17, marginTop: 12, padding: 11 },
  error: { color: Colors.danger, fontFamily: Typography.body, fontSize: 11, lineHeight: 17, marginTop: 10 },
  actions: { gap: 10, marginTop: 18 },
  retryCard: { backgroundColor: Colors.peach, borderRadius: 16, gap: 10, marginTop: 18, padding: 14 },
  retryText: { color: Colors.deep, fontFamily: Typography.body, fontSize: 12, lineHeight: 18 },
  privacy: { color: Colors.muted, fontFamily: Typography.body, fontSize: 10, lineHeight: 15, marginTop: 16, textAlign: 'center' },
});
