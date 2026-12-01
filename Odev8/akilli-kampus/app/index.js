import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import Buton from '../components/Buton';
import { Colors, DURUM_RENKLERI } from '../constants/Colors';
import { bildirimleriGetir } from '../utils/storage';

const KISAYOLLAR = [
  { baslik: 'Kampüs Haritası', altBaslik: 'Konumları birlikte gör', rota: '/kampus-haritasi', ikon: '⌖' },
  { baslik: 'Kampüs Özeti', altBaslik: 'Kategori ve durum grafikleri', rota: '/istatistik', ikon: '▥' },
];

export default function AnaSayfa() {
  const router = useRouter();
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
          if (aktif) Alert.alert('Kayıtlar okunamadı', 'Cihazdaki bildirimler yüklenirken bir sorun oluştu.');
        })
        .finally(() => {
          if (aktif) setYukleniyor(false);
        });
      return () => {
        aktif = false;
      };
    }, [])
  );

  const durumSayisi = (durum) => bildirimler.filter((item) => item.durum === durum).length;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.ustSatir}>
          <View>
            <Text style={styles.miniBaslik}>DAHA GÜZEL BİR KAMPÜS İÇİN</Text>
            <Text style={styles.logo}>Kampüs{'\n'}Günlüğü</Text>
          </View>
          <View style={styles.logoRozeti}><Text style={styles.logoIkon}>⌖</Text></View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroEtiket}>KAMPÜSTEN HABERDAR OL</Text>
          <Text style={styles.heroBaslik}>Küçük bir bildirim,{'\n'}büyük bir fark yaratır.</Text>
          <Text style={styles.heroAlt}>Karşılaştığın sorunu fotoğrafı ve konumuyla paylaş.</Text>
          <Buton
            baslik="＋  Yeni bildirim oluştur"
            onPress={() => router.push('/yeni-bildirim')}
            style={styles.heroButon}
            metinStili={styles.heroButonYazi}
            renk={Colors.surfaceAlt}
          />
        </View>

        <View style={styles.bolumBaslikSatiri}>
          <View>
            <Text style={styles.bolumUst}>GENEL BAKIŞ</Text>
            <Text style={styles.bolumBaslik}>Bildirim durumu</Text>
          </View>
          {yukleniyor && <ActivityIndicator color={Colors.primary} />}
        </View>

        <View style={styles.istatistikler}>
          <View style={styles.istatistikKarti}>
            <Text style={styles.sayi}>{yukleniyor ? '—' : bildirimler.length}</Text>
            <Text style={styles.istatistikEtiketi}>Toplam</Text>
          </View>
          {['Beklemede', 'İşlemde', 'Çözüldü'].map((durum) => (
            <View key={durum} style={styles.istatistikKarti}>
              <Text style={[styles.sayi, { color: DURUM_RENKLERI[durum] }]}>
                {yukleniyor ? '—' : durumSayisi(durum)}
              </Text>
              <Text style={styles.istatistikEtiketi}>{durum}</Text>
            </View>
          ))}
        </View>

        <View style={styles.bolumBaslikSatiri}>
          <View>
            <Text style={styles.bolumUst}>KEŞFET</Text>
            <Text style={styles.bolumBaslik}>Kampüs araçları</Text>
          </View>
        </View>

        <View style={styles.kisayollar}>
          {KISAYOLLAR.map((item) => (
            <Pressable
              key={item.rota}
              onPress={() => router.push(item.rota)}
              style={({ pressed }) => [styles.kisayolKarti, pressed && styles.basilmis]}
            >
              <View style={styles.kisayolIkon}><Text style={styles.kisayolIkonYazi}>{item.ikon}</Text></View>
              <View style={styles.kisayolBilgi}>
                <Text style={styles.kisayolBaslik}>{item.baslik}</Text>
                <Text style={styles.kisayolAlt}>{item.altBaslik}</Text>
              </View>
              <Text style={styles.ok}>›</Text>
            </Pressable>
          ))}
        </View>

        <Buton
          baslik="Bildirimlerimi görüntüle"
          onPress={() => router.push('/bildirimler')}
          renk={Colors.deep}
          style={styles.listeButon}
        />

        <View style={styles.ipucu}>
          <Text style={styles.ipucuBaslik}>Nasıl çalışır?</Text>
          <Text style={styles.ipucuMetin}>Fotoğraf ekle  ·  Konumu işaretle  ·  Kampüsle paylaş</Text>
          <Text style={styles.ipucuAlt}>Kayıtlar cihazında saklanır; internet olmasa da bildirim oluşturabilirsin.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { padding: 18, paddingBottom: 34 },
  ustSatir: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 },
  miniBaslik: { color: Colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginBottom: 5 },
  logo: { color: Colors.deep, fontSize: 28, fontWeight: '900', lineHeight: 31 },
  logoRozeti: { alignItems: 'center', backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 22, borderWidth: 1, height: 54, justifyContent: 'center', width: 54 },
  logoIkon: { color: Colors.primary, fontSize: 31, fontWeight: '700' },
  hero: { backgroundColor: Colors.deep, borderRadius: 24, marginBottom: 25, overflow: 'hidden', padding: 20 },
  heroEtiket: { color: '#E8D9F0', fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 9 },
  heroBaslik: { color: '#FFFDF9', fontSize: 23, fontWeight: '900', lineHeight: 29 },
  heroAlt: { color: '#E8D9F0', fontSize: 13, lineHeight: 19, marginTop: 9, maxWidth: 280 },
  heroButon: { alignSelf: 'flex-start', marginTop: 17, minHeight: 44, paddingHorizontal: 15, paddingVertical: 10 },
  heroButonYazi: { color: Colors.deep, fontSize: 13 },
  bolumBaslikSatiri: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  bolumUst: { color: Colors.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.2 },
  bolumBaslik: { color: Colors.text, fontSize: 18, fontWeight: '900', marginTop: 3 },
  istatistikler: { flexDirection: 'row', gap: 8, marginBottom: 25 },
  istatistikKarti: { alignItems: 'center', backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 16, borderWidth: 1, flex: 1, minHeight: 82, justifyContent: 'center', paddingHorizontal: 5, paddingVertical: 11 },
  sayi: { color: Colors.deep, fontSize: 23, fontWeight: '900' },
  istatistikEtiketi: { color: Colors.muted, fontSize: 10, fontWeight: '700', marginTop: 3, textAlign: 'center' },
  kisayollar: { gap: 10, marginBottom: 12 },
  kisayolKarti: { alignItems: 'center', backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 16, borderWidth: 1, flexDirection: 'row', minHeight: 76, paddingHorizontal: 13, paddingVertical: 11 },
  kisayolIkon: { alignItems: 'center', backgroundColor: Colors.surfaceAlt, borderRadius: 13, height: 46, justifyContent: 'center', width: 46 },
  kisayolIkonYazi: { color: Colors.primary, fontSize: 25, fontWeight: '800' },
  kisayolBilgi: { flex: 1, marginLeft: 12 },
  kisayolBaslik: { color: Colors.text, fontSize: 14, fontWeight: '800' },
  kisayolAlt: { color: Colors.muted, fontSize: 11, marginTop: 4 },
  ok: { color: Colors.primary, fontSize: 25, fontWeight: '700', paddingHorizontal: 5 },
  listeButon: { marginTop: 3 },
  ipucu: { backgroundColor: '#F4EBDD', borderRadius: 16, marginTop: 18, padding: 15 },
  ipucuBaslik: { color: Colors.deep, fontSize: 14, fontWeight: '900', marginBottom: 5 },
  ipucuMetin: { color: Colors.text, fontSize: 12, fontWeight: '700', lineHeight: 19 },
  ipucuAlt: { color: Colors.muted, fontSize: 11, lineHeight: 16, marginTop: 5 },
  basilmis: { opacity: 0.82 },
});
