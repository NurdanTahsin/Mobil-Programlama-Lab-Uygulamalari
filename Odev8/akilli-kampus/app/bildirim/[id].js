import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import Buton from '../../components/Buton';
import { Colors, DURUMLAR, DURUM_RENKLERI, KATEGORI_RENKLERI } from '../../constants/Colors';
import { bildirimDurumuGuncelle, bildirimGetir, bildirimSil } from '../../utils/storage';

export default function BildirimDetay() {
  const params = useLocalSearchParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const router = useRouter();
  const [bildirim, setBildirim] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [islemde, setIslemde] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let aktif = true;
      setYukleniyor(true);
      bildirimGetir(id)
        .then((veri) => {
          if (aktif) setBildirim(veri);
        })
        .catch(() => {
          if (aktif) Alert.alert('Bildirim açılamadı', 'Kayıtlı bildirimin bilgileri okunamadı.');
        })
        .finally(() => {
          if (aktif) setYukleniyor(false);
        });
      return () => {
        aktif = false;
      };
    }, [id])
  );

  async function durumDegistir(durum) {
    if (!bildirim || durum === bildirim.durum || islemde) return;
    setIslemde(true);
    try {
      await bildirimDurumuGuncelle(bildirim.id, durum);
      setBildirim((eski) => ({ ...eski, durum }));
    } catch (error) {
      Alert.alert('Durum güncellenemedi', error.message || 'Değişiklik kaydedilirken bir sorun oluştu.');
    } finally {
      setIslemde(false);
    }
  }

  function silmeyiOnayla() {
    Alert.alert('Bildirimi sil', 'Bu kayıt ve ona ait fotoğraf cihazdan silinsin mi?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          setIslemde(true);
          try {
            await bildirimSil(id);
            router.replace('/bildirimler');
          } catch (error) {
            Alert.alert('Bildirim silinemedi', error.message || 'Kayıt silinirken bir sorun oluştu.');
          } finally {
            setIslemde(false);
          }
        },
      },
    ]);
  }

  async function haritadaAc() {
    if (!bildirim?.konum) return;
    const { latitude, longitude } = bildirim.konum;
    const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('Harita açılamadı', error.message || 'Cihazda harita bağlantısı açılamadı.');
    }
  }

  const region = bildirim?.konum
    ? {
        ...bildirim.konum,
        latitudeDelta: 0.012,
        longitudeDelta: 0.012,
      }
    : null;

  return (
    <>
      <Stack.Screen options={{ title: bildirim?.baslik || 'Bildirim Detayı' }} />
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        {yukleniyor ? (
          <ActivityIndicator color={Colors.primary} size="large" style={styles.yukleme} />
        ) : !bildirim ? (
          <View style={styles.bos}>
            <Text style={styles.bosBaslik}>Bildirim bulunamadı</Text>
            <Text style={styles.bosMetin}>Kayıt silinmiş veya bu cihazda mevcut değil.</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
            {bildirim.fotograf && <Image source={{ uri: bildirim.fotograf }} style={styles.fotograf} />}
            <View style={styles.rozetler}>
              <Text style={[styles.kategori, { color: KATEGORI_RENKLERI[bildirim.kategori] || Colors.primary }]}>
                {bildirim.kategori}
              </Text>
              <Text style={[styles.durum, { color: DURUM_RENKLERI[bildirim.durum] || Colors.muted }]}>
                ●  {bildirim.durum}
              </Text>
            </View>
            <Text style={styles.baslik}>{bildirim.baslik}</Text>
            <Text style={styles.tarih}>{new Date(bildirim.tarih).toLocaleString('tr-TR')}</Text>

            <View style={styles.kart}>
              <Text style={styles.kartBaslik}>Sorun hakkında</Text>
              <Text style={styles.aciklama}>{bildirim.aciklama}</Text>
            </View>

            <Text style={styles.etiket}>Bildirim durumunu güncelle</Text>
            <View style={styles.durumSecenekleri}>
              {DURUMLAR.map((durum) => {
                const secili = durum === bildirim.durum;
                return (
                  <Text
                    accessibilityRole="button"
                    key={durum}
                    onPress={() => durumDegistir(durum)}
                    style={[
                      styles.durumSecenegi,
                      secili && { backgroundColor: DURUM_RENKLERI[durum], borderColor: DURUM_RENKLERI[durum] },
                    ]}
                  >
                    <Text style={[styles.durumSecenegiYazi, secili && styles.durumSecenegiYaziSecili]}>{durum}</Text>
                  </Text>
                );
              })}
            </View>

            <View style={styles.kart}>
              <Text style={styles.kartBaslik}>Konum bilgisi</Text>
              <Text style={styles.aciklama}>{bildirim.adres || 'Adres bilgisi bulunamadı.'}</Text>
              <Text style={styles.koordinat}>
                {bildirim.konum.latitude.toFixed(6)}, {bildirim.konum.longitude.toFixed(6)}
              </Text>
            </View>
            <MapView initialRegion={region} style={styles.harita}>
              <Marker
                coordinate={bildirim.konum}
                title={bildirim.baslik}
                description={bildirim.kategori}
                pinColor={KATEGORI_RENKLERI[bildirim.kategori] || Colors.primary}
              />
            </MapView>
            <Buton baslik="Haritada aç" onPress={haritadaAc} renk={Colors.deep} style={styles.haritaButon} />
            <Buton baslik={islemde ? 'İşleniyor…' : 'Bildirimi sil'} onPress={silmeyiOnayla} disabled={islemde} renk={Colors.danger} style={styles.silButon} />
          </ScrollView>
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  yukleme: { flex: 1 },
  container: { padding: 17, paddingBottom: 32 },
  fotograf: { backgroundColor: Colors.surface, borderRadius: 19, height: 230, width: '100%' },
  rozetler: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  kategori: { fontSize: 12, fontWeight: '900' },
  durum: { fontSize: 12, fontWeight: '800' },
  baslik: { color: Colors.text, fontSize: 24, fontWeight: '900', lineHeight: 30, marginTop: 7 },
  tarih: { color: Colors.muted, fontSize: 11, marginTop: 5 },
  kart: { backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 16, borderWidth: 1, marginTop: 15, padding: 15 },
  kartBaslik: { color: Colors.text, fontSize: 14, fontWeight: '900', marginBottom: 7 },
  aciklama: { color: Colors.muted, fontSize: 13, lineHeight: 20 },
  etiket: { color: Colors.text, fontSize: 13, fontWeight: '900', marginBottom: 9, marginTop: 18 },
  durumSecenekleri: { flexDirection: 'row', gap: 7 },
  durumSecenegi: { alignItems: 'center', backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 20, borderWidth: 1, flex: 1, justifyContent: 'center', paddingHorizontal: 5, paddingVertical: 10 },
  durumSecenegiYazi: { color: Colors.text, fontSize: 10, fontWeight: '800' },
  durumSecenegiYaziSecili: { color: '#FFFDF9' },
  koordinat: { color: Colors.deep, fontSize: 11, fontWeight: '700', marginTop: 7 },
  harita: { borderRadius: 17, height: 220, marginTop: 13, overflow: 'hidden' },
  haritaButon: { marginTop: 11 },
  silButon: { marginTop: 10 },
  bos: { alignItems: 'center', flex: 1, justifyContent: 'center', padding: 24 },
  bosBaslik: { color: Colors.text, fontSize: 18, fontWeight: '900' },
  bosMetin: { color: Colors.muted, fontSize: 13, marginTop: 6, textAlign: 'center' },
});
