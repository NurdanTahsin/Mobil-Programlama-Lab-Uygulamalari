import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { DURUMLAR, KATEGORILER } from '../constants/Colors';

const ANAHTAR = 'kampus_bildirimleri';
const FOTOGRAF_KLASORU = `${FileSystem.documentDirectory}bildirimler/`;

export async function bildirimleriGetir() {
  const veri = await AsyncStorage.getItem(ANAHTAR);
  if (!veri) return [];

  const bildirimler = JSON.parse(veri);
  if (!Array.isArray(bildirimler)) {
    throw new Error('Kayıtlı bildirim verileri okunabilir biçimde değil.');
  }
  return bildirimler;
}

export async function fotografKaydet(uri, id) {
  if (!FileSystem.documentDirectory) {
    throw new Error('Cihazda fotoğraf saklama alanı kullanılamıyor.');
  }

  await FileSystem.makeDirectoryAsync(FOTOGRAF_KLASORU, {
    intermediates: true,
  });

  const temizUri = uri.split(/[?#]/, 1)[0];
  const uzanti = temizUri.match(/\.[a-zA-Z0-9]+$/)?.[0] || '.jpg';
  const dosyaYolu = `${FOTOGRAF_KLASORU}${id}${uzanti}`;
  await FileSystem.copyAsync({ from: uri, to: dosyaYolu });
  return dosyaYolu;
}

export async function fotografSil(uri) {
  if (uri) {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  }
}

export async function bildirimKaydet(bildirim) {
  const mevcutlar = await bildirimleriGetir();
  await AsyncStorage.setItem(ANAHTAR, JSON.stringify([bildirim, ...mevcutlar]));
}

export async function bildirimGetir(id) {
  const bildirimler = await bildirimleriGetir();
  return bildirimler.find((bildirim) => bildirim.id === id) || null;
}

export async function bildirimDurumuGuncelle(id, durum) {
  if (!DURUMLAR.includes(durum)) {
    throw new Error('Seçilen bildirim durumu geçerli değil.');
  }

  const bildirimler = await bildirimleriGetir();
  const varMi = bildirimler.some((bildirim) => bildirim.id === id);
  if (!varMi) {
    throw new Error('Güncellenecek bildirim bulunamadı.');
  }

  const guncelListe = bildirimler.map((bildirim) =>
    bildirim.id === id ? { ...bildirim, durum } : bildirim
  );
  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(guncelListe));
}

export async function bildirimSil(id) {
  const bildirimler = await bildirimleriGetir();
  const silinecek = bildirimler.find((bildirim) => bildirim.id === id);
  if (!silinecek) {
    throw new Error('Silinecek bildirim bulunamadı.');
  }

  if (silinecek.fotograf) {
    await fotografSil(silinecek.fotograf);
  }

  const guncelListe = bildirimler.filter((bildirim) => bildirim.id !== id);
  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(guncelListe));
}

export function bildirimVerisiGecerli(bildirim) {
  return Boolean(
    bildirim &&
      typeof bildirim.baslik === 'string' &&
      typeof bildirim.aciklama === 'string' &&
      KATEGORILER.includes(bildirim.kategori) &&
      DURUMLAR.includes(bildirim.durum) &&
      bildirim.konum &&
      Number.isFinite(bildirim.konum.latitude) &&
      Number.isFinite(bildirim.konum.longitude)
  );
}
