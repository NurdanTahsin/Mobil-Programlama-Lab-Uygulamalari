import React from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Typography } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import useFitTrack from '../../hooks/useFitTrack';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { profile, activities, loading, error } = useFitTrack();
  const today = new Date();
  const todayActivities = activities.filter((activity) => {
    const startedAt = new Date(activity.startedAt);
    return (
      !Number.isNaN(startedAt.getTime()) &&
      startedAt.getFullYear() === today.getFullYear() &&
      startedAt.getMonth() === today.getMonth() &&
      startedAt.getDate() === today.getDate()
    );
  });
  const todaySteps = todayActivities.reduce((sum, item) => sum + (Number(item.steps) || 0), 0);
  const todayDistance = todayActivities.reduce(
    (sum, item) => sum + (Number(item.distanceKm) || 0),
    0
  );
  const todayMinutes = Math.floor(
    todayActivities.reduce((sum, item) => sum + (Number(item.durationSeconds) || 0), 0) / 60
  );
  const stepGoal = profile?.dailyStepGoal || 8000;
  const progressPercent =
    stepGoal > 0 ? Math.min(100, Math.round((todaySteps / stepGoal) * 100)) : 0;
  const shareDailySummary = async () => {
    try {
      await Share.share({
        message: `FitTrack günlük özetim\n${todaySteps.toLocaleString('tr-TR')} adım · ${todayDistance.toFixed(2)} km · ${todayMinutes} dk\nGünlük hedef: ${progressPercent}%`,
      });
    } catch (reason) {
      Alert.alert('Özet paylaşılamadı', reason.message || 'Lütfen tekrar deneyin.');
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.eyebrow}>BUGÜN KENDİN İÇİN BİR ADIM</Text>
            <Text style={styles.brand}>FitTrack</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.displayName || user?.email || 'F').slice(0, 1).toLocaleUpperCase('tr-TR')}
            </Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>MERHABA</Text>
          <Text style={styles.heroTitle}>
            {profile?.displayName?.trim() || user?.displayName?.trim() || 'FitTrack üyesi'}
          </Text>
          <Text style={styles.heroText}>
            İyi hissetmek için büyük hedefler değil, sana uygun küçük adımlar yeterli.
          </Text>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionEyebrow}>GÜNLÜK ÖZET</Text>
            <Text style={styles.sectionTitle}>Bugünkü hareketin</Text>
          </View>
          <Text style={styles.dateLabel}>
            {new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' }).format(new Date())}
          </Text>
        </View>

        <View style={styles.metrics}>
          <View style={[styles.metricCard, { backgroundColor: Colors.tealSurface }]}>
            <Text style={[styles.metricValue, { color: Colors.accentTeal }]}>{loading ? '—' : todaySteps.toLocaleString('tr-TR')}</Text>
            <Text style={styles.metricLabel}>Adım</Text>
          </View>
          <View style={[styles.metricCard, { backgroundColor: Colors.blueSurface }]}>
            <Text style={[styles.metricValue, { color: Colors.accentBlue }]}>{loading ? '—' : todayDistance.toFixed(2)}</Text>
            <Text style={styles.metricLabel}>Kilometre</Text>
          </View>
          <View style={[styles.metricCard, { backgroundColor: Colors.coralSurface }]}>
            <Text style={[styles.metricValue, { color: Colors.accentCoral }]}>{loading ? '—' : todayMinutes}</Text>
            <Text style={styles.metricLabel}>Dakika</Text>
          </View>
        </View>

        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}><Text style={styles.emptyIconText}>♡</Text></View>
          <Text style={styles.emptyTitle}>Her başlangıç değerlidir</Text>
          <Text style={styles.emptyText}>
            Bugün {todaySteps.toLocaleString('tr-TR')} / {stepGoal.toLocaleString('tr-TR')} adım
          </Text>
          <View
            accessibilityLabel={`Günlük adım hedefinin yüzde ${progressPercent}'i tamamlandı`}
            accessibilityRole="progressbar"
            style={styles.progressTrack}
          >
            <View
              style={[
                styles.progressFill,
                { width: `${progressPercent}%` },
              ]}
            />
          </View>
          {!loading && todayActivities.length === 0 && (
            <Text style={styles.emptyText}>Her başlangıç değerlidir. Bugünkü ilk aktiviteni kaydet.</Text>
          )}
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          <Text style={styles.emptyText}>
            Günlük adım hedefini profilinden değiştirebilirsin.
          </Text>
          <PrimaryButton
            onPress={() => router.push('/activity')}
            style={styles.startButton}
            title="＋  Aktivite başlat"
          />
          <PrimaryButton
            disabled={loading}
            onPress={shareDailySummary}
            style={styles.shareButton}
            title="Günlük özetimi paylaş"
            variant="secondary"
          />
        </View>

        <View style={styles.accountCard}>
          <Text style={styles.accountTitle}>Hesap bilgisi</Text>
          <Text style={styles.accountEmail}>{user?.email}</Text>
          <Text style={styles.accountNote}>Profilin ve aktivitelerin hesabına özel olarak saklanır.</Text>
        </View>
        <PrimaryButton
          onPress={() => router.push('/history')}
          style={styles.historyButton}
          title="Aktivite geçmişim"
          variant="secondary"
        />
        <View style={styles.linkRow}>
          <PrimaryButton onPress={() => router.push('/stats')} title="İstatistikler" variant="secondary" style={styles.linkButton} />
          <PrimaryButton onPress={() => router.push('/badges')} title="Rozetler" variant="secondary" style={styles.linkButton} />
        </View>
        <PrimaryButton
          onPress={() => router.push('/profile')}
          style={styles.profileButton}
          title="Profil ve hatırlatmalar"
          variant="secondary"
        />
        <PrimaryButton
          onPress={() => router.push('/sensors')}
          title="Cihaz sensörlerini keşfet"
          variant="secondary"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: Colors.background, flex: 1 },
  container: { padding: 18, paddingBottom: 32 },
  topRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 },
  eyebrow: { color: Colors.muted, fontFamily: Typography.bodyBold, fontSize: 9, letterSpacing: 0.9 },
  brand: { color: Colors.deep, fontFamily: Typography.display, fontSize: 38, lineHeight: 47 },
  avatar: { alignItems: 'center', backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 22, borderWidth: 1, height: 46, justifyContent: 'center', width: 46 },
  avatarText: { color: Colors.deep, fontFamily: Typography.bodyBold, fontSize: 18 },
  hero: { backgroundColor: Colors.deep, borderRadius: 23, marginBottom: 25, padding: 20 },
  heroEyebrow: { color: Colors.lavender, fontFamily: Typography.bodyBold, fontSize: 10, letterSpacing: 1 },
  heroTitle: { color: Colors.surfaceAlt, fontFamily: Typography.bodyBold, fontSize: 24, marginTop: 4 },
  heroText: { color: '#F1E8F4', fontFamily: Typography.body, fontSize: 13, lineHeight: 20, marginTop: 7 },
  sectionHeading: { alignItems: 'flex-end', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  sectionEyebrow: { color: Colors.primary, fontFamily: Typography.bodyBold, fontSize: 10, letterSpacing: 1 },
  sectionTitle: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 18, marginTop: 3 },
  dateLabel: { color: Colors.muted, fontFamily: Typography.body, fontSize: 11, marginBottom: 3 },
  metrics: { flexDirection: 'row', gap: 9, marginBottom: 17 },
  metricCard: { alignItems: 'center', borderRadius: 16, flex: 1, justifyContent: 'center', minHeight: 88, padding: 9 },
  metricValue: { color: Colors.deep, fontFamily: Typography.bodyBold, fontSize: 23 },
  metricLabel: { color: Colors.text, fontFamily: Typography.body, fontSize: 11, marginTop: 2 },
  emptyCard: { alignItems: 'center', backgroundColor: Colors.surfaceAlt, borderColor: Colors.border, borderRadius: 20, borderWidth: 1, marginBottom: 15, padding: 20 },
  emptyIcon: { alignItems: 'center', backgroundColor: Colors.peach, borderRadius: 22, height: 44, justifyContent: 'center', width: 44 },
  emptyIconText: { color: Colors.primary, fontSize: 25 },
  emptyTitle: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 16, marginTop: 12 },
  emptyText: { color: Colors.muted, fontFamily: Typography.body, fontSize: 12, lineHeight: 18, marginTop: 5, textAlign: 'center' },
  startButton: { alignSelf: 'stretch', marginTop: 16 },
  shareButton: { alignSelf: 'stretch', marginTop: 9 },
  progressTrack: { backgroundColor: Colors.surfaceAlt, borderRadius: 8, height: 9, marginTop: 13, overflow: 'hidden', width: '100%' },
  progressFill: { backgroundColor: Colors.primary, borderRadius: 8, height: '100%' },
  historyButton: { marginBottom: 12 },
  linkRow: { flexDirection: 'row', gap: 9 },
  linkButton: { flex: 1, marginBottom: 12 },
  profileButton: { marginBottom: 12 },
  accountCard: { backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 16, borderWidth: 1, marginBottom: 14, padding: 14 },
  accountTitle: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 13 },
  accountEmail: { color: Colors.deep, fontFamily: Typography.body, fontSize: 12, marginTop: 5 },
  accountNote: { color: Colors.muted, fontFamily: Typography.body, fontSize: 10, marginTop: 4 },
  spinner: { marginTop: 10 },
  error: { color: Colors.danger, fontFamily: Typography.body, fontSize: 12, lineHeight: 18, marginBottom: 14, marginTop: 8 },
});
