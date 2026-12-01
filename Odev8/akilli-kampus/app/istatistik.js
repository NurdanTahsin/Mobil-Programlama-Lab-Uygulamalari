import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Colors, DURUMLAR, DURUM_RENKLERI, KATEGORILER, KATEGORI_RENKLERI } from '../constants/Colors';
import { bildirimleriGetir } from '../utils/storage';

function GrafikSatiri({ baslik, adet, enYuksek, renk }) {
  const oran = enYuksek === 0 ? 0 : (adet / enYuksek) * 100;
  return (
    <View style={styles.grafikSatiri}>
      <View style={styles.grafikEtiketSatiri}>
        <Text style={styles.grafikEtiket}>{baslik}</Text>
        <Text style={styles.grafikAdet}>{adet}</Text>
      </View>
      <View style={styles.cubukArkaPlan}>
        <View style={[styles.cubuk, { backgroundColor: renk, width: `${oran}%` }]} />
      </View>
    </View>
  );
}

export default function Istatistik() {
  const [bildirimler, setBildirimler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let aktif = true;
      setYukleniyor(true);
      bildirimleriGetir()
        .then((veri) => {
          if (aktif) setBildirimler(veri);
        })
        .catch(() => {
          if (aktif) Alert.alert('İstatistikler yüklenemedi', 'Kayıtlı bildirimler okunurken bir sorun oluştu.');
        })
        .finally(() => {
          if (aktif) setYukleniyor(false);
        });
      return () => {
        aktif = false;
      };
    }, [])
  );

  const kategoriSayilari = KATEGORILER.map((kategori) => ({
    ad: kategori,
    adet: bildirimler.filter((item) => item.kategori === kategori).length,
  }));
  const durumSayilari = DURUMLAR.map((durum) => ({
    ad: durum,
    adet: bildirimler.filter((item) => item.durum === durum).length,
  }));
  const tamamlanma = bildirimler.length
    ? Math.round((durumSayilari.find((item) => item.ad === 'Çözüldü').adet / bildirimler.length) * 100)
    : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>KAMPÜSÜN NABZI</Text>
        <Text style={styles.baslik}>Küçük bir özet</Text>
        <Text style={styles.altBaslik}>Kayıtlı bildirimlerin kategori ve çözüm durumu.</Text>

        {yukleniyor ? (
          <ActivityIndicator color={Colors.primary} size="large" style={styles.yukleme} />
        ) : (
          <>
            <View style={styles.ozetKart}>
              <View style={styles.ozetMetin}>
                <Text style={styles.ozetEtiket}>TOPLAM BİLDİRİM</Text>
                <Text style={styles.toplam}>{bildirimler.length}</Text>
              </View>
              <View style={styles.tamamlanmaRozeti}>
                <Text style={styles.tamamlanmaSayi}>%{tamamlanma}</Text>
                <Text style={styles.tamamlanmaYazi}>çözüldü</Text>
              </View>
            </View>

            {bildirimler.length === 0 ? (
              <View style={styles.bos}>
                <Text style={styles.bosBaslik}>Henüz grafik oluşturacak veri yok</Text>
                <Text style={styles.bosMetin}>Yeni bir kampüs bildirimi eklediğinde dağılımı burada görebilirsin.</Text>
              </View>
            ) : (
              <>
                <View style={styles.grafikKarti}>
                  <Text style={styles.grafikBaslik}>Kategorilere göre</Text>
                  <Text style={styles.grafikAlt}>En çok bildirilen konu başlıkları</Text>
                  {kategoriSayilari.map((item) => (
                    <GrafikSatiri
                      key={item.ad}
                      baslik={item.ad}
                      adet={item.adet}
                      enYuksek={Math.max(...kategoriSayilari.map((satir) => satir.adet))}
                      renk={KATEGORI_RENKLERI[item.ad]}
                    />
                  ))}
                </View>

                <View style={styles.grafikKarti}>
                  <Text style={styles.grafikBaslik}>Çözüm süreci</Text>
                  <Text style={styles.grafikAlt}>Bildirimlerin güncel durum dağılımı</Text>
                  {durumSayilari.map((item) => (
                    <GrafikSatiri
                      key={item.ad}
                      baslik={item.ad}
                      adet={item.adet}
                      enYuksek={Math.max(...durumSayilari.map((satir) => satir.adet))}
                      renk={DURUM_RENKLERI[item.ad]}
                    />
                  ))}
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: Colors.background, flex: 1 },
  container: { padding: 17, paddingBottom: 30 },
  kicker: { color: Colors.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.2, marginTop: 12 },
  baslik: { color: Colors.text, fontSize: 25, fontWeight: '900', marginTop: 4 },
  altBaslik: { color: Colors.muted, fontSize: 12, marginTop: 5 },
  yukleme: { marginTop: 50 },
  ozetKart: { alignItems: 'center', backgroundColor: Colors.deep, borderRadius: 20, flexDirection: 'row', justifyContent: 'space-between', marginTop: 19, paddingHorizontal: 20, paddingVertical: 18 },
  ozetMetin: { alignItems: 'flex-start' },
  ozetEtiket: { color: '#E8D9F0', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  toplam: { color: '#FFFDF9', fontSize: 34, fontWeight: '900', marginTop: 2 },
  tamamlanmaRozeti: { alignItems: 'center', backgroundColor: '#FFFDF9', borderRadius: 15, minWidth: 78, paddingHorizontal: 12, paddingVertical: 10 },
  tamamlanmaSayi: { color: Colors.success, fontSize: 18, fontWeight: '900' },
  tamamlanmaYazi: { color: Colors.muted, fontSize: 10, marginTop: 2 },
  grafikKarti: { backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 18, borderWidth: 1, marginTop: 15, padding: 16 },
  grafikBaslik: { color: Colors.text, fontSize: 15, fontWeight: '900' },
  grafikAlt: { color: Colors.muted, fontSize: 11, marginTop: 4 },
  grafikSatiri: { marginTop: 15 },
  grafikEtiketSatiri: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  grafikEtiket: { color: Colors.text, fontSize: 11, fontWeight: '700' },
  grafikAdet: { color: Colors.deep, fontSize: 11, fontWeight: '900' },
  cubukArkaPlan: { backgroundColor: Colors.surfaceAlt, borderRadius: 5, height: 9, overflow: 'hidden' },
  cubuk: { borderRadius: 5, height: 9, minWidth: 0 },
  bos: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 16, marginTop: 16, padding: 20 },
  bosBaslik: { color: Colors.text, fontSize: 14, fontWeight: '900', textAlign: 'center' },
  bosMetin: { color: Colors.muted, fontSize: 12, lineHeight: 18, marginTop: 6, textAlign: 'center' },
});
