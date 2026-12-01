import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import { useFocusEffect, useRouter } from 'expo-router';
import { Colors, KATEGORILER, KATEGORI_RENKLERI } from '../constants/Colors';
import { bildirimleriGetir, bildirimVerisiGecerli } from '../utils/storage';

export default function KampusHaritasi() {
  const router = useRouter();
  const haritaRef = useRef(null);
  const [bildirimler, setBildirimler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let aktif = true;
      setYukleniyor(true);
      bildirimleriGetir()
        .then((veri) => {
          if (aktif) setBildirimler(veri.filter(bildirimVerisiGecerli));
        })
        .catch(() => {
          if (aktif) Alert.alert('Harita yüklenemedi', 'Kayıtlı bildirimler okunurken bir sorun oluştu.');
        })
        .finally(() => {
          if (aktif) setYukleniyor(false);
        });
      return () => {
        aktif = false;
      };
    }, [])
  );

  const ilkKonum = bildirimler[0]?.konum;
  const ilkBolge = ilkKonum
    ? { ...ilkKonum, latitudeDelta: 0.025, longitudeDelta: 0.025 }
    : undefined;

  function haritayiHazirla() {
    if (bildirimler.length > 1) {
      haritaRef.current?.fitToCoordinates(
        bildirimler.map((item) => item.konum),
        { edgePadding: { top: 70, right: 55, bottom: 100, left: 55 }, animated: true }
      );
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <View style={styles.baslikAlani}>
        <Text style={styles.kicker}>KAMPÜSTEKİ NOKTALAR</Text>
        <Text style={styles.baslik}>Kampüs Haritası</Text>
        <Text style={styles.altBaslik}>
          {bildirimler.length} bildirim konumu · İşaretçiye dokun, ayrıntıyı gör
        </Text>
      </View>

      {yukleniyor ? (
        <ActivityIndicator color={Colors.primary} size="large" style={styles.yukleme} />
      ) : bildirimler.length === 0 ? (
        <View style={styles.bos}>
          <Text style={styles.bosIkon}>⌖</Text>
          <Text style={styles.bosBaslik}>Haritada gösterilecek kayıt yok</Text>
          <Text style={styles.bosMetin}>Konum bilgisi eklenmiş bildirimler oluşturduğunda burada görünecek.</Text>
        </View>
      ) : (
        <>
          <MapView
            ref={haritaRef}
            initialRegion={ilkBolge}
            onMapReady={haritayiHazirla}
            style={styles.harita}
          >
            {bildirimler.map((item) => (
              <Marker
                key={item.id}
                coordinate={item.konum}
                title={item.baslik}
                description={`${item.kategori} · ${item.durum}`}
                pinColor={KATEGORI_RENKLERI[item.kategori] || Colors.primary}
                onCalloutPress={() => router.push(`/bildirim/${item.id}`)}
              />
            ))}
          </MapView>
          <View style={styles.lejant}>
            {KATEGORILER.map((kategori) => (
              <View key={kategori} style={styles.lejantOgesi}>
                <View style={[styles.nokta, { backgroundColor: KATEGORI_RENKLERI[kategori] }]} />
                <Text style={styles.lejantYazi}>{kategori}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: Colors.background, flex: 1 },
  baslikAlani: { paddingHorizontal: 17, paddingTop: 12, paddingBottom: 13 },
  kicker: { color: Colors.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.2 },
  baslik: { color: Colors.text, fontSize: 23, fontWeight: '900', marginTop: 4 },
  altBaslik: { color: Colors.muted, fontSize: 11, marginTop: 5 },
  yukleme: { flex: 1 },
  harita: { flex: 1, minHeight: 300, width: '100%' },
  lejant: { backgroundColor: Colors.surface, borderTopColor: Colors.border, borderTopWidth: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 9, paddingHorizontal: 15, paddingVertical: 12 },
  lejantOgesi: { alignItems: 'center', flexDirection: 'row', gap: 5 },
  nokta: { borderRadius: 5, height: 9, width: 9 },
  lejantYazi: { color: Colors.muted, fontSize: 9, fontWeight: '700' },
  bos: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: 28 },
  bosIkon: { color: Colors.primary, fontSize: 44, fontWeight: '900' },
  bosBaslik: { color: Colors.text, fontSize: 16, fontWeight: '900', marginTop: 8, textAlign: 'center' },
  bosMetin: { color: Colors.muted, fontSize: 12, lineHeight: 18, marginTop: 6, textAlign: 'center' },
});
