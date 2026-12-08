import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline } from 'react-native-maps';
import PrimaryButton from '../components/PrimaryButton';
import { Colors, Typography } from '../constants/theme';
import { useDemoUser } from '../context/DemoContext';
import { deleteActivity, updateActivity, watchUserActivities } from '../services/localDataService';

const ACTIVITY_LABELS = {
  walking: 'Yürüyüş',
  running: 'Koşu',
  cycling: 'Bisiklet',
};

function formatDuration(seconds = 0) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes} dk ${remainder} sn`;
}

export default function HistoryScreen() {
  const { user } = useDemoUser();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [stepsText, setStepsText] = useState('');
  const [distanceText, setDistanceText] = useState('');
  const [saving, setSaving] = useState(false);
  const [viewingRoute, setViewingRoute] = useState(null);

  useEffect(() => {
    const unsubscribe = watchUserActivities(
      user.uid,
      (items) => {
        setActivities(items);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        Alert.alert('Geçmiş yüklenemedi', error.message || 'Bağlantını kontrol edip tekrar dene.');
      }
    );
    return unsubscribe;
  }, [user.uid]);

  const beginEdit = (item) => {
    setEditing(item);
    setStepsText(String(item.steps || 0));
    setDistanceText(String(item.distanceKm || 0));
  };

  const saveEdit = async () => {
    const steps = Number(stepsText);
    const distanceKm = Number(distanceText.replace(',', '.'));
    if (!Number.isInteger(steps) || steps < 0 || !Number.isFinite(distanceKm) || distanceKm < 0) {
      Alert.alert('Geçersiz değer', 'Adım ve mesafe sıfır veya daha büyük olmalıdır.');
      return;
    }

    setSaving(true);
    try {
      await updateActivity(user.uid, editing.id, { steps, distanceKm });
      setEditing(null);
    } catch (error) {
      Alert.alert('Değişiklik kaydedilemedi', error.message || 'Lütfen tekrar deneyin.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (item) => {
    Alert.alert('Aktiviteyi sil?', 'Bu kayıt hesabından kalıcı olarak kaldırılır.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteActivity(user.uid, item.id);
          } catch (error) {
            Alert.alert('Kayıt silinemedi', error.message || 'Lütfen tekrar deneyin.');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const startedAt = item.startedAt ? new Date(item.startedAt) : null;
    const dateLabel =
      startedAt && !Number.isNaN(startedAt.getTime())
        ? startedAt.toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })
        : 'Tarih bilgisi yok';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.activityIcon}>
            <Text style={styles.activityIconText}>♡</Text>
          </View>
          <View style={styles.activityInfo}>
            <Text style={styles.activityTitle}>{ACTIVITY_LABELS[item.activityType] || 'Aktivite'}</Text>
            <Text style={styles.date}>{dateLabel}</Text>
          </View>
          <Text style={styles.duration}>{formatDuration(item.durationSeconds)}</Text>
        </View>
        <View style={styles.stats}>
          <Text style={styles.stat}>👣 {item.steps || 0} adım</Text>
          <Text style={styles.stat}>↗ {Number(item.distanceKm || 0).toFixed(2)} km</Text>
        </View>
        <View style={styles.actions}>
          {item.route?.length > 0 && (
            <Pressable
              accessibilityRole="button"
              onPress={() => setViewingRoute(item.route)}
              style={styles.actionButton}
            >
              <Text style={styles.actionText}>Rotayı gör</Text>
            </Pressable>
          )}
          <Pressable accessibilityRole="button" onPress={() => beginEdit(item)} style={styles.actionButton}>
            <Text style={styles.actionText}>Düzenle</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => confirmDelete(item)} style={styles.actionButton}>
            <Text style={[styles.actionText, styles.deleteText]}>Sil</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.eyebrow}>KENDİ İLERLEMEN</Text>
        <Text style={styles.heading}>Aktivite geçmişi</Text>
        <Text style={styles.intro}>Kayıtlarını düzenleyebilir veya silebilirsin.</Text>
        {loading ? (
          <Text style={styles.emptyText}>Aktiviteler yükleniyor…</Text>
        ) : activities.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Henüz aktivite yok</Text>
            <Text style={styles.emptyText}>İlk aktiviteni kaydettiğinde geçmişin burada görünür.</Text>
          </View>
        ) : (
          <FlatList
            contentContainerStyle={styles.list}
            data={activities}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      <Modal animationType="slide" onRequestClose={() => setEditing(null)} transparent visible={!!editing}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Aktiviteyi düzenle</Text>
            <Text style={styles.fieldLabel}>Adım sayısı</Text>
            <TextInput
              accessibilityLabel="Adım sayısı"
              keyboardType="number-pad"
              onChangeText={setStepsText}
              style={styles.input}
              value={stepsText}
            />
            <Text style={styles.fieldLabel}>Mesafe (km)</Text>
            <TextInput
              accessibilityLabel="Mesafe kilometre"
              keyboardType="decimal-pad"
              onChangeText={setDistanceText}
              style={styles.input}
              value={distanceText}
            />
            <PrimaryButton disabled={saving} onPress={saveEdit} title={saving ? 'Kaydediliyor…' : 'Değişiklikleri kaydet'} />
            <Pressable accessibilityRole="button" onPress={() => setEditing(null)} style={styles.cancel}>
              <Text style={styles.cancelText}>Vazgeç</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      <Modal animationType="slide" onRequestClose={() => setViewingRoute(null)} transparent visible={!!viewingRoute}>
        <View style={styles.modalBackdrop}>
          <View style={styles.routeModal}>
            <Text style={styles.modalTitle}>Kaydedilen rota</Text>
            {viewingRoute?.length > 0 && (
              <MapView
                initialRegion={{
                  ...viewingRoute[viewingRoute.length - 1],
                  latitudeDelta: 0.012,
                  longitudeDelta: 0.012,
                }}
                region={{
                  ...viewingRoute[viewingRoute.length - 1],
                  latitudeDelta: 0.012,
                  longitudeDelta: 0.012,
                }}
                style={styles.routeMap}
                toolbarEnabled={false}
              >
                <Marker coordinate={viewingRoute[0]} title="Başlangıç" />
                {viewingRoute.length > 1 && (
                  <>
                    <Polyline coordinates={viewingRoute} strokeColor={Colors.primary} strokeWidth={4} />
                    <Marker coordinate={viewingRoute[viewingRoute.length - 1]} title="Bitiş" pinColor={Colors.success} />
                  </>
                )}
              </MapView>
            )}
            <Pressable accessibilityRole="button" onPress={() => setViewingRoute(null)} style={styles.cancel}>
              <Text style={styles.cancelText}>Kapat</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: Colors.background, flex: 1 },
  container: { flex: 1, paddingHorizontal: 18, paddingTop: 16 },
  eyebrow: { color: Colors.primary, fontFamily: Typography.bodyBold, fontSize: 10, letterSpacing: 1 },
  heading: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 22, marginTop: 4 },
  intro: { color: Colors.muted, fontFamily: Typography.body, fontSize: 12, marginBottom: 16, marginTop: 4 },
  list: { gap: 11, paddingBottom: 25 },
  card: { backgroundColor: Colors.surfaceAlt, borderColor: Colors.border, borderRadius: 18, borderWidth: 1, padding: 14 },
  cardHeader: { alignItems: 'center', flexDirection: 'row' },
  activityIcon: { alignItems: 'center', backgroundColor: Colors.lavender, borderRadius: 15, height: 42, justifyContent: 'center', width: 42 },
  activityIconText: { color: Colors.primary, fontSize: 23 },
  activityInfo: { flex: 1, marginLeft: 10 },
  activityTitle: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 14 },
  date: { color: Colors.muted, fontFamily: Typography.body, fontSize: 10, marginTop: 3 },
  duration: { color: Colors.deep, fontFamily: Typography.bodyBold, fontSize: 11 },
  stats: { flexDirection: 'row', gap: 18, marginTop: 14 },
  stat: { color: Colors.deep, fontFamily: Typography.body, fontSize: 12 },
  actions: { borderTopColor: Colors.border, borderTopWidth: 1, flexDirection: 'row', gap: 18, marginTop: 13, paddingTop: 9 },
  actionButton: { justifyContent: 'center', minHeight: 34 },
  actionText: { color: Colors.primary, fontFamily: Typography.bodyBold, fontSize: 12 },
  deleteText: { color: Colors.danger },
  emptyCard: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 18, marginTop: 15, padding: 22 },
  emptyTitle: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 15 },
  emptyText: { color: Colors.muted, fontFamily: Typography.body, fontSize: 12, lineHeight: 18, marginTop: 8, textAlign: 'center' },
  modalBackdrop: { backgroundColor: '#1D142B88', flex: 1, justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: Colors.surfaceAlt, borderRadius: 20, gap: 9, padding: 20 },
  routeModal: { backgroundColor: Colors.surfaceAlt, borderRadius: 20, gap: 10, padding: 15 },
  routeMap: { borderRadius: 14, height: 360, width: '100%' },
  modalTitle: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 18, marginBottom: 5 },
  fieldLabel: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 12 },
  input: { backgroundColor: Colors.surfaceAlt, borderColor: Colors.border, borderRadius: 12, borderWidth: 1, color: Colors.text, fontFamily: Typography.body, minHeight: 46, marginBottom: 4, paddingHorizontal: 12 },
  cancel: { alignItems: 'center', justifyContent: 'center', minHeight: 42 },
  cancelText: { color: Colors.muted, fontFamily: Typography.bodyBold, fontSize: 12 },
});
