import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Typography } from '../constants/theme';

const REQUIRED_SETTINGS = [
  'EXPO_PUBLIC_FIREBASE_API_KEY',
  'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'EXPO_PUBLIC_FIREBASE_APP_ID',
];

export default function SetupScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.brand}>FitTrack</Text>
        <Text style={styles.heading}>Firebase bağlantısı gerekli</Text>
        <Text style={styles.body}>
          Uygulama hesabını açmak ve verilerini güvenli şekilde eşitlemek için Firebase ayarlarını ekle.
        </Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Yapılacaklar</Text>
          <Text style={styles.body}>1. Firebase Console’da proje oluştur ve Email/Password girişini etkinleştir.</Text>
          <Text style={styles.body}>2. Firestore veritabanı kur ve fittrack/firestore.rules kurallarını yayımla.</Text>
          <Text style={styles.body}>3. fittrack klasöründe .env.example dosyasını .env olarak kopyalayıp proje ayarlarını doldur.</Text>
          {REQUIRED_SETTINGS.map((setting) => (
            <Text key={setting} style={styles.setting}>{setting}</Text>
          ))}
          <Text style={styles.body}>4. Expo’yu yeniden başlat: npx expo start -c</Text>
        </View>
        <Text style={styles.note}>
          Firebase istemci ayarları uygulama içinde kullanılır. Firestore erişimi ayrıca güvenlik kurallarıyla sınırlandırılır.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: Colors.background, flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: 22 },
  brand: { color: Colors.deep, fontFamily: Typography.display, fontSize: 43, textAlign: 'center' },
  heading: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 20, marginTop: 8, textAlign: 'center' },
  body: { color: Colors.muted, fontFamily: Typography.body, fontSize: 12, lineHeight: 19, marginTop: 10 },
  card: { backgroundColor: Colors.surfaceAlt, borderColor: Colors.border, borderRadius: 18, borderWidth: 1, marginTop: 20, padding: 16 },
  cardTitle: { color: Colors.text, fontFamily: Typography.bodyBold, fontSize: 14 },
  setting: { color: Colors.deep, fontFamily: Typography.bodyBold, fontSize: 10, marginTop: 7 },
  note: { color: Colors.muted, fontFamily: Typography.body, fontSize: 10, lineHeight: 16, marginTop: 16, textAlign: 'center' },
});
