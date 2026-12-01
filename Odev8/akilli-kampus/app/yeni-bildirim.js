import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import Buton from '../components/Buton';
import { Colors, KATEGORILER, KATEGORI_RENKLERI } from '../constants/Colors';
import { bildirimKaydet, fotografKaydet, fotografSil } from '../utils/storage';

export default function YeniBildirim() {
  const router = useRouter();
  const [baslik, setBaslik] = useState('');
  const [aciklama, setAciklama] = useState('');
  const [kategori, setKategori] = useState(KATEGORILER[0]);
  const [fotograf, setFotograf] = useState(null);
  const [konum, setKonum] = useState(null);
  const [adres, setAdres] = useState('');
  const [konumYukleniyor, setKonumYukleniyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  async function fotografCek() {
    try {
      const izin = await ImagePicker.requestCameraPermissionsAsync();
      if (!izin.granted) {
        Alert.alert('Kamera izni gerekli', 'Fotoğraf çekmek için kamera erişimine izin verin.');
        return;
      }

      const sonuc = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.75,
      });
      if (!sonuc.canceled && sonuc.assets?.[0]?.uri) {
        setFotograf(sonuc.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Kamera açılamadı', error.message || 'Fotoğraf çekilirken bir sorun oluştu.');
    }
  }

  async function galeridenSec() {
    try {
      const sonuc = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.75,
      });
      if (!sonuc.canceled && sonuc.assets?.[0]?.uri) {
        setFotograf(sonuc.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Galeri açılamadı', error.message || 'Fotoğraf seçilirken bir sorun oluştu.');
    }
  }

  async function konumAl() {
    setKonumYukleniyor(true);
    try {
      const izin = await Location.requestForegroundPermissionsAsync();
      if (!izin.granted) {
        Alert.alert('Konum izni gerekli', 'Bildirim konumunu kaydetmek için uygulama kullanılırken konum izni verin.');
        return;
      }

      const servisAcik = await Location.hasServicesEnabledAsync();
      if (!servisAcik) {
        Alert.alert('Konum servisi kapalı', 'Cihaz ayarlarından konum servisini açıp tekrar deneyin.');
        return;
      }

      const sonuc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const koordinatlar = {
        latitude: sonuc.coords.latitude,
        longitude: sonuc.coords.longitude,
      };
      setKonum(koordinatlar);
      setAdres('');

      try {
        const adresler = await Location.reverseGeocodeAsync(koordinatlar);
        const bulunanAdres = adresler[0];
        if (bulunanAdres) {
          setAdres(
            [
              bulunanAdres.street,
              bulunanAdres.district,
              bulunanAdres.city || bulunanAdres.subregion,
              bulunanAdres.region,
              bulunanAdres.country,
            ]
              .filter(Boolean)
              .join(', ')
          );
        }
      } catch {
        setAdres('Adres bilgisi alınamadı; koordinatlar kaydedildi.');
      }
    } catch (error) {
      Alert.alert('Konum alınamadı', error.message || 'Konum bilgisi okunurken bir sorun oluştu.');
    } finally {
      setKonumYukleniyor(false);
    }
  }

  async function kaydet() {
    if (kaydediliyor) return;
    if (!baslik.trim() || !aciklama.trim()) {
      Alert.alert('Eksik bilgi', 'Başlık ve açıklama alanlarını doldurun.');
      return;
    }
    if (!fotograf) {
      Alert.alert('Fotoğraf gerekli', 'Sorunu anlatan bir fotoğraf ekleyin.');
      return;
    }
    if (!konum) {
      Alert.alert('Konum gerekli', 'Bildirimi kaydetmeden önce mevcut konumu alın.');
      return;
    }

    setKaydediliyor(true);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    let kaliciFotograf = null;
    try {
      kaliciFotograf = await fotografKaydet(fotograf, id);
      await bildirimKaydet({
        id,
        baslik: baslik.trim(),
        aciklama: aciklama.trim(),
        kategori,
        fotograf: kaliciFotograf,
        konum,
        adres,
        tarih: new Date().toISOString(),
        durum: 'Beklemede',
      });

      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (error) {
        console.warn('Dokunsal geri bildirim kullanılamadı:', error);
      }

      Alert.alert('Bildirim kaydedildi', 'Kampüs sorun bildirimin listenize eklendi.', [
        { text: 'Tamam', onPress: () => router.replace('/bildirimler') },
      ]);
    } catch (error) {
      if (kaliciFotograf) {
        try {
          await fotografSil(kaliciFotograf);
        } catch (silmeHatasi) {
          console.warn('Kaydedilemeyen bildirimin fotoğrafı temizlenemedi:', silmeHatasi);
        }
      }
      Alert.alert('Bildirim kaydedilemedi', error.message || 'Kayıt sırasında bir sorun oluştu.');
    } finally {
      setKaydediliyor(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.aciklamaUst}>KAMPÜSÜN İÇİN BİR NOT</Text>
        <Text style={styles.sayfaBaslik}>Sorunu bize göster.</Text>
        <Text style={styles.sayfaAlt}>Fotoğraf ve konum ekleyerek çözüm için doğru noktayı tarif et.</Text>

        <Text style={styles.etiket}>Sorunun fotoğrafı</Text>
        {fotograf ? (
          <Image source={{ uri: fotograf }} style={styles.fotograf} />
        ) : (
          <View style={styles.fotografBos}>
            <Text style={styles.fotografIkon}>▧</Text>
            <Text style={styles.bosBaslik}>Henüz fotoğraf eklenmedi</Text>
            <Text style={styles.bosAlt}>Kamera ile çek veya galerinden seç</Text>
          </View>
        )}
        <View style={styles.fotografButonlari}>
          <Buton baslik="Kamera" onPress={fotografCek} disabled={kaydediliyor} style={styles.fotografButon} />
          <Buton baslik="Galeriden seç" onPress={galeridenSec} disabled={kaydediliyor} renk={Colors.deep} style={styles.fotografButon} />
        </View>

        <Text style={styles.etiket}>Bildirim başlığı</Text>
        <TextInput
          accessibilityLabel="Bildirim başlığı"
          maxLength={70}
          onChangeText={setBaslik}
          placeholder="Örn. Kütüphane ışığı çalışmıyor"
          placeholderTextColor={Colors.muted}
          style={styles.input}
          value={baslik}
        />
        <Text style={styles.karakterSayisi}>{baslik.length}/70</Text>

        <Text style={styles.etiket}>Kategori</Text>
        <View style={styles.kategoriler}>
          {KATEGORILER.map((item) => {
            const secili = kategori === item;
            return (
              <Text
                accessibilityRole="button"
                key={item}
                onPress={() => setKategori(item)}
                style={[
                  styles.kategori,
                  secili && { backgroundColor: KATEGORI_RENKLERI[item], borderColor: KATEGORI_RENKLERI[item] },
                ]}
              >
                <Text style={[styles.kategoriYazi, secili && styles.kategoriYaziSecili]}>{item}</Text>
              </Text>
            );
          })}
        </View>

        <Text style={styles.etiket}>Sorun açıklaması</Text>
        <TextInput
          accessibilityLabel="Sorun açıklaması"
          maxLength={500}
          multiline
          onChangeText={setAciklama}
          placeholder="Sorunun nerede ve nasıl ortaya çıktığını kısaca anlat."
          placeholderTextColor={Colors.muted}
          style={[styles.input, styles.aciklamaInput]}
          textAlignVertical="top"
          value={aciklama}
        />

        <Text style={styles.etiket}>Sorunun konumu</Text>
        <Buton
          baslik={konumYukleniyor ? 'Konum alınıyor…' : '⌖  Mevcut konumumu al'}
          onPress={konumAl}
          disabled={konumYukleniyor || kaydediliyor}
          renk={Colors.deep}
        />
        {konumYukleniyor && <ActivityIndicator color={Colors.primary} style={styles.yukleme} />}
        {konum && (
          <View style={styles.konumKarti}>
            <Text style={styles.konumBaslik}>✓  Konum hazır</Text>
            <Text style={styles.konumMetin}>{adres || 'Adres bulunamadı; koordinatlar kaydedilecek.'}</Text>
            <Text style={styles.koordinat}>
              {konum.latitude.toFixed(5)}°, {konum.longitude.toFixed(5)}°
            </Text>
          </View>
        )}

        <Buton
          baslik={kaydediliyor ? 'Kaydediliyor…' : 'Bildirimi kaydet'}
          onPress={kaydet}
          disabled={kaydediliyor || konumYukleniyor}
          style={styles.kaydetButon}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  container: { padding: 18, paddingBottom: 34 },
  aciklamaUst: { color: Colors.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.3, marginTop: 3 },
  sayfaBaslik: { color: Colors.text, fontSize: 24, fontWeight: '900', marginTop: 5 },
  sayfaAlt: { color: Colors.muted, fontSize: 13, lineHeight: 19, marginBottom: 15, marginTop: 5 },
  etiket: { color: Colors.text, fontSize: 14, fontWeight: '800', marginBottom: 8, marginTop: 14 },
  fotograf: { backgroundColor: Colors.surface, borderRadius: 18, height: 210, width: '100%' },
  fotografBos: { alignItems: 'center', backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 18, borderStyle: 'dashed', borderWidth: 1, height: 175, justifyContent: 'center' },
  fotografIkon: { color: Colors.primary, fontSize: 38, fontWeight: '800' },
  bosBaslik: { color: Colors.text, fontSize: 13, fontWeight: '800', marginTop: 8 },
  bosAlt: { color: Colors.muted, fontSize: 11, marginTop: 4 },
  fotografButonlari: { flexDirection: 'row', gap: 10, marginTop: 10 },
  fotografButon: { flex: 1, minHeight: 44 },
  input: { backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 13, borderWidth: 1, color: Colors.text, fontSize: 14, minHeight: 50, paddingHorizontal: 14, paddingVertical: 12 },
  karakterSayisi: { color: Colors.muted, fontSize: 10, textAlign: 'right', marginTop: 4 },
  kategoriler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kategori: { backgroundColor: Colors.surface, borderColor: Colors.border, borderRadius: 20, borderWidth: 1, overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 9 },
  kategoriYazi: { color: Colors.text, fontSize: 12, fontWeight: '700' },
  kategoriYaziSecili: { color: '#FFFDF9' },
  aciklamaInput: { minHeight: 112, paddingTop: 13 },
  yukleme: { marginVertical: 12 },
  konumKarti: { backgroundColor: '#EFE8F3', borderRadius: 14, marginTop: 11, padding: 13 },
  konumBaslik: { color: Colors.success, fontSize: 13, fontWeight: '900', marginBottom: 5 },
  konumMetin: { color: Colors.text, fontSize: 12, lineHeight: 18 },
  koordinat: { color: Colors.muted, fontSize: 11, marginTop: 5 },
  kaydetButon: { marginTop: 22 },
});
