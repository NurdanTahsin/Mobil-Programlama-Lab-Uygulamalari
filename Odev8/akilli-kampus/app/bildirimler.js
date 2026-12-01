import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Colors, DURUM_RENKLERI, KATEGORILER, KATEGORI_RENKLERI } from '../constants/Colors';
import { bildirimleriGetir } from '../utils/storage';

const FILTRELER = ['Tümü', ...KATEGORILER];

export default function Bildirimler() {
  const router = useRouter();
  const [bildirimler, setBildirimler] = useState([]);
  const [arama, setArama] = useState('');
  const [filtre, setFiltre] = useState('Tümü');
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
          if (aktif) Alert.alert('Bildirimler yüklenemedi', 'Cihazdaki kayıtları okurken bir sorun oluştu.');
        })
        .finally(() => {
          if (aktif) setYukleniyor(false);
        });
      return () => {
        aktif = false;
      };
    }, [])
  );

  const filtreliBildirimler = useMemo(() => {
    const aranan = arama.trim().toLocaleLowerCase('tr-TR');
    return bildirimler.filter((item) => {
      const kategoriUygun = filtre === 'Tümü' || item.kategori === filtre;
      const aramaMetni = `${item.baslik || ''} ${item.aciklama || ''}`.toLocaleLowerCase('tr-TR');
      return kategoriUygun && aramaMetni.includes(aranan);
    });
  }, [arama, bildirimler, filtre]);

  function bildirimKarti({ item }) {
    const kategoriRengi = KATEGORI_RENKLERI[item.kategori] || Colors.muted;
    const durumRengi = DURUM_RENKLERI[item.durum] || Colors.muted;
    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(`/bildirim/${item.id}`)}
        style={({ pressed }) => [styles.kart, pressed && styles.basilmis]}
      >
        {item.fotograf ? (
          <Image source={{ uri: item.fotograf }} style={styles.fotograf} />
        ) : (
          <View style={styles.fotografYok}><Text style={styles.fotografYokYazi}>⌖</Text></View>
        )}
        <View style={styles.kartIcerik}>
          <View style={styles.rozetSatiri}>
            <Text style={[styles.rozet, { color: kategoriRengi, backgroundColor: `${kategoriRengi}18` }]}>{item.kategori}</Text>
            <Text style={[styles.durum, { color: durumRengi }]}>{item.durum}</Text>
          </View>
          <Text style={styles.baslik} numberOfLines={1}>{item.baslik}</Text>
          <Text style={styles.aciklama} numberOfLines={2}>{item.aciklama}</Text>
          <View style={styles.altSatir}>
            <Text style={styles.konum} numberOfLines={1}>⌖  {item.adres || 'Konum kaydedildi'}</Text>
            <Text style={styles.ok}>›</Text>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <FlatList
        data={filtreliBildirimler}
        keyExtractor={(item) => item.id}
        renderItem={bildirimKarti}
        contentContainerStyle={styles.liste}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <Text style={styles.kicker}>KAMPÜSTEN GELENLER</Text>
            <Text style={styles.baslikSayfa}>Bildirimlerim</Text>
            <Text style={styles.altBaslik}>{bildirimler.length} kayıt · fotoğraf ve konum cihazında saklanır</Text>
            <TextInput
              accessibilityLabel="Bildirimlerde ara"
              onChangeText={setArama}
              placeholder="Başlık veya açıklama ara"
              placeholderTextColor={Colors.muted}
              style={styles.arama}
              value={arama}
            />
            <FlatList
              data={FILTRELER}
              horizontal
              keyExtractor={(item) => item}
              renderItem={({ item }) => {
                const secili = filtre === item;
                return (
                  <Pressable
                    onPress={() => setFiltre(item)}
                    style={[styles.filtre, secili && styles.filtreSecili]}
                  >
                    <Text style={[styles.filtreYazi, secili && styles.filtreYaziSecili]}>{item}</Text>
                  </Pressable>
                );
              }}
              showsHorizontalScrollIndicator={false}
              style={styles.filtreListesi}
            />
            <View style={styles.sonucBaslik}>
              <Text style={styles.sonucYazi}>{filtreliBildirimler.length} bildirim</Text>
              {yukleniyor && <ActivityIndicator size="small" color={Colors.primary} />}
            </View>
          </View>
        }
        ListEmptyComponent={
          yukleniyor ? null : (
            <View style={styles.bos}>
              <Text style={styles.bosIkon}>▤</Text>
              <Text style={styles.bosBaslik}>Burada henüz bildirim yok</Text>
              <Text style={styles.bosMetin}>
                {bildirimler.length ? 'Arama veya kategori filtresini değiştir.' : 'Kampüsteki bir sorunu bildirerek başlayabilirsin.'}
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  liste: { paddingHorizontal: 16, paddingBottom: 24 },
  kicker: { color: Colors.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.3, marginTop: 13 },
  baslikSayfa: { color: Colors.text, fontSize: 25, fontWeight: '900', marginTop: 4 },
  altBaslik: { color: Colors.muted, fontSize: 12, marginTop: 5 },
  arama: { backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 13, borderWidth: 1, color: Colors.text, fontSize: 14, marginTop: 17, paddingHorizontal: 14, paddingVertical: 12 },
  filtreListesi: { marginHorizontal: -2, marginTop: 13 },
  filtre: { backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 18, borderWidth: 1, marginHorizontal: 3, paddingHorizontal: 12, paddingVertical: 8 },
  filtreSecili: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filtreYazi: { color: Colors.muted, fontSize: 11, fontWeight: '700' },
  filtreYaziSecili: { color: '#FFFDF9' },
  sonucBaslik: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 9, marginTop: 16 },
  sonucYazi: { color: Colors.muted, fontSize: 11, fontWeight: '700' },
  kart: { backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 17, borderWidth: 1, flexDirection: 'row', marginBottom: 11, overflow: 'hidden', padding: 10 },
  fotograf: { backgroundColor: Colors.surfaceAlt, borderRadius: 12, height: 96, width: 92 },
  fotografYok: { alignItems: 'center', backgroundColor: Colors.surfaceAlt, borderRadius: 12, height: 96, justifyContent: 'center', width: 92 },
  fotografYokYazi: { color: Colors.primary, fontSize: 30, fontWeight: '800' },
  kartIcerik: { flex: 1, justifyContent: 'center', marginLeft: 11, minWidth: 0 },
  rozetSatiri: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  rozet: { borderRadius: 10, fontSize: 9, fontWeight: '800', overflow: 'hidden', paddingHorizontal: 7, paddingVertical: 4 },
  durum: { fontSize: 9, fontWeight: '800', marginLeft: 5 },
  baslik: { color: Colors.text, fontSize: 14, fontWeight: '900' },
  aciklama: { color: Colors.muted, fontSize: 11, lineHeight: 15, marginTop: 3 },
  altSatir: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  konum: { color: Colors.deep, flex: 1, fontSize: 9, fontWeight: '700' },
  ok: { color: Colors.primary, fontSize: 20, fontWeight: '700', marginLeft: 4 },
  bos: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 18, marginTop: 14, padding: 25 },
  bosIkon: { color: Colors.primary, fontSize: 35, fontWeight: '900' },
  bosBaslik: { color: Colors.text, fontSize: 15, fontWeight: '900', marginTop: 7 },
  bosMetin: { color: Colors.muted, fontSize: 12, lineHeight: 18, marginTop: 5, textAlign: 'center' },
  basilmis: { opacity: 0.82 },
});
