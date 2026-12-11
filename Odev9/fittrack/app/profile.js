import React, { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import useFitTrack from '../hooks/useFitTrack';
import { cancelDailyReminder, scheduleDailyReminder } from '../services/notificationService';
import { updateUserProfile } from '../services/firestoreService';
import PrimaryButton from '../components/PrimaryButton';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { profile, loading, error } = useFitTrack();
  const [name, setName] = useState(null);
  const [goal, setGoal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notificationBusy, setNotificationBusy] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const saveProfile = async () => {
    const displayName = (name ?? profile?.displayName ?? user.displayName ?? '').trim();
    const dailyStepGoal = Number(goal ?? profile?.dailyStepGoal ?? 8000);
    if (!displayName) {
      Alert.alert('Ad gerekli', 'Profilde görünecek adını yaz.');
      return;
    }
    if (!Number.isInteger(dailyStepGoal) || dailyStepGoal < 1000 || dailyStepGoal > 50000) {
      Alert.alert('Hedef geçersiz', 'Günlük adım hedefi 1.000 ile 50.000 arasında olmalıdır.');
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile(user.uid, { displayName, dailyStepGoal });
      Alert.alert('Profil güncellendi', 'Adın ve günlük hedefin kaydedildi.');
    } catch (reason) {
      Alert.alert('Profil kaydedilemedi', reason.message || 'Lütfen tekrar deneyin.');
    } finally {
      setSaving(false);
    }
  };

  const toggleReminder = async (enabled) => {
    setNotificationBusy(true);
    try {
      if (enabled) {
        const scheduled = await scheduleDailyReminder(user.uid);
        if (!scheduled) {
          Alert.alert('Bildirim izni gerekli', 'Günlük hatırlatma için cihaz ayarlarından bildirim izni ver.');
          return;
        }
      } else {
        await cancelDailyReminder(user.uid);
      }

      try {
        await updateUserProfile(user.uid, {
          notificationPreferences: {
            ...profile?.notificationPreferences,
            dailyReminder: enabled,
          },
        });
      } catch (reason) {
        if (enabled) {
          await cancelDailyReminder(user.uid);
        } else if (profile?.notificationPreferences?.dailyReminder) {
          await scheduleDailyReminder(user.uid);
        }
        throw reason;
      }
    } catch (reason) {
      Alert.alert('Hatırlatma ayarı değiştirilemedi', reason.message || 'Lütfen tekrar deneyin.');
    } finally {
      setNotificationBusy(false);
    }
  };

  const confirmLogout = () => {
    Alert.alert('Çıkış yapılsın mı?', 'Bu cihazda FitTrack hesabından çıkış yapacaksın.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış yap',
        onPress: async () => {
          setLoggingOut(true);
          try {
            if (profile?.notificationPreferences?.dailyReminder) {
              await cancelDailyReminder(user.uid);
            }
            await logout();
          } catch (reason) {
            Alert.alert('Çıkış yapılamadı', reason.message || 'Lütfen tekrar deneyin.');
          } finally {
            setLoggingOut(false);
          }
        },
      },
    ]);
  };

  const dailyReminderEnabled = profile?.notificationPreferences?.dailyReminder === true;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>SANA GÖRE AYARLAR</Text>
        <Text style={styles.heading}>Profilin</Text>
        {loading && <Text style={styles.note}>Profil yükleniyor…</Text>}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Görünen ad</Text>
          <TextInput
            accessibilityLabel="Görünen ad"
            autoCapitalize="words"
            onChangeText={setName}
            style={styles.input}
            value={name ?? profile?.displayName ?? user.displayName ?? ''}
          />
          <Text style={styles.fieldLabel}>Günlük adım hedefi</Text>
          <TextInput
            accessibilityLabel="Günlük adım hedefi"
            keyboardType="number-pad"
            onChangeText={(text) => setGoal(text.replace(/[^\d]/g, ''))}
            style={styles.input}
            value={goal ?? String(profile?.dailyStepGoal || 8000)}
          />
          <Text style={styles.note}>Hedefini 1.000–50.000 adım aralığında seçebilirsin.</Text>
          <PrimaryButton disabled={saving || loading} onPress={saveProfile} title={saving ? 'Kaydediliyor…' : 'Profili kaydet'} />
        </View>

        {Platform.OS === 'web' ? (
          <View style={styles.preferenceRow}>
            <View style={styles.preferenceText}>
              <Text style={styles.preferenceTitle}>Günlük hatırlatma</Text>
              <Text style={styles.note}>Yerel hatırlatmalar mobil uygulamada kullanılabilir.</Text>
            </View>
          </View>
        ) : (
          <View style={styles.preferenceRow}>
            <View style={styles.preferenceText}>
              <Text style={styles.preferenceTitle}>Günlük hatırlatma</Text>
              <Text style={styles.note}>Her akşam 20.00’de cihazında yerel bildirim al.</Text>
            </View>
            <Switch
              accessibilityLabel="Günlük hareket hatırlatması"
              disabled={notificationBusy || loading}
              onValueChange={toggleReminder}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              value={dailyReminderEnabled}
            />
          </View>
        )}

        <View style={styles.account}>
          <Text style={styles.accountLabel}>Hesap e-postası</Text>
          <Text style={styles.accountValue}>{user.email}</Text>
          <Text style={styles.note}>Profilin ve aktivitelerin hesabına özel olarak saklanır.</Text>
        </View>
        <PrimaryButton
          disabled={loggingOut}
          onPress={confirmLogout}
          title={loggingOut ? 'Çıkış yapılıyor…' : 'Hesaptan çıkış yap'}
          variant="secondary"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: Colors.background, flex: 1 },
  container: { gap: 13, padding: 18, paddingBottom: 30 },
  eyebrow: { color: Colors.primary, fontFamily: Typography.bodyBold, fontSize: 10, letterSpacing: 1 },
  heading: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 22, marginTop: 2 },
  card: { backgroundColor: Colors.surfaceAlt, borderColor: Colors.border, borderRadius: 18, borderWidth: 1, gap: 8, padding: 15 },
  fieldLabel: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 12 },
  input: { backgroundColor: Colors.surfaceAlt, borderColor: Colors.border, borderRadius: 12, borderWidth: 1, color: Colors.text, fontFamily: Typography.body, minHeight: 47, marginBottom: 5, paddingHorizontal: 12 },
  note: { color: Colors.muted, fontFamily: Typography.body, fontSize: 10, lineHeight: 15 },
  error: { color: Colors.danger, fontFamily: Typography.body, fontSize: 11 },
  preferenceRow: { alignItems: 'center', backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 16, borderWidth: 1, flexDirection: 'row', gap: 10, justifyContent: 'space-between', padding: 14 },
  preferenceText: { flex: 1 },
  preferenceTitle: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 13, marginBottom: 3 },
  account: { backgroundColor: Colors.surface, borderRadius: 15, gap: 4, padding: 14 },
  accountLabel: { color: Colors.muted, fontFamily: Typography.bodyBold, fontSize: 10 },
  accountValue: { color: Colors.text, fontFamily: Typography.body, fontSize: 12 },
});
