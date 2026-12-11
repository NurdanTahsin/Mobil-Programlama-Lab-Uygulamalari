# Mobil Programlama Laboratuvarları

<p align="center">
  <strong>React Native · Expo · Expo Router · JavaScript</strong>
</p>

<p align="center">
  Bu depo, Mobil Programlama laboratuvarlarında hazırlanan sunum ödevini ve 2–9. haftalara ait React Native uygulamalarını tek bir çalışma alanında toplar.
</p>

---

## Hızlı Başlangıç

Ödev 2–9 bağımsız Expo projeleridir. Ödev 1 bir uygulama değil, React ve React Native sunum slaytıdır.

```powershell
cd .\Odev9\fittrack
npm install
npx expo start
```

Expo Go ile terminaldeki QR kodu okutarak uygulamayı telefonda deneyebilirsiniz. Diğer ödevleri kendi klasörlerine geçerek ayrı ayrı çalıştırabilirsiniz.

| Ödev | Uygulama | Ana Konular |
|---:|---|---|
| [1](./Odev1(takim)/React%20-%20React%20Native.pptx) | React ve React Native Sunumu | Temel kavramlar, farklar, mimari |
| [2](./Odev2/README.md) | Kişisel Tanıtım Kartı | View, Text, Image, Pressable, Ionicons |
| [3](./Odev3/README.md) | Teknik Destek Yönetim Paneli | Flexbox, FlatList, filtreleme, state |
| [4](./Odev4/README.md) | Akıllı Arıza Talep Yönetimi | Form, doğrulama, uzun basma, silme |
| [5](./Odev5/README.md) | Expo Router Uygulamaları | Üç ekran akışı, dinamik rota, bileşenler |
| [6](./Odev6/README.md) | Kampüs Market | Arama, ürün detayı, Context API sepet |
| [7](./Odev7/eticaret-lab/README.md) | MORA Atelier | Ürün API’si, dinamik rota, sepet yönetimi |
| [8](./Odev8/akilli-kampus/README.md) | Akıllı Kampüs | Fotoğraf, GPS, yerel bildirimler, harita ve istatistikler |
| [9](./Odev9/fittrack/README.md) | FitTrack | Firebase hesapları, aktivite takibi, günlük hedefler ve istatistikler |

---

## Ortak Tasarım Sistemi

Projelerde lila, krem ve açık mor renklerden oluşan tutarlı bir mobil arayüz dili kullanılmıştır.

| Kullanım | Renk |
|---|---|
| Ana zemin | `#FFF4DF` |
| Kart yüzeyi | `#F7F1FF` |
| Ana metin | `#30233B` |
| Yardımcı metin | `#766A80` |
| Başlık/temalı vurgu | `#60356F` |
| Birincil mor | `#7C4D9E` |
| Kenarlık | `#D8C8E5` |
| Teal vurgu | `#286B63` |
| Mercan vurgu | `#A04E37` |
| Kehribar vurgu | `#856015` |
| Mavi vurgu | `#365F89` |
| Erik vurgu | `#875078` |

FitTrack, ortak krem-lila-mor paletini bu kontrastlı vurgu renkleriyle genişletir. Ortak yaklaşım; okunabilir kontrast, yumuşak köşe kenarları, küçük etiketler, güçlü başlık hiyerarşisi ve yeniden kullanılabilir bileşenlerden oluşur.

---

# Ödev 1 — React ve React Native Sunumu

**Sunum klasörü:** [Odev1(takim)](./Odev1(takim))

Bu ekip sunumu, React ve React Native kavramlarını ve aralarındaki temel farkları tanıtır.

### İçerik

- React ve React Native kavramları
- React ile React Native arasındaki temel farklar
- React bileşen yapısı
- Mobil kullanıcı arayüzüne genel giriş
- Sunum dosyası ve takım çalışması çıktısı

[Sunum dosyasını aç](./Odev1(takim)/React%20-%20React%20Native.pptx)

---

# Ödev 2 — Kişisel Tanıtım Kartı

**Klasör:** [Odev2](./Odev2)

Profil görseli, ad-soyad, bölüm, konum, kişisel profil ve iletişim etkileşimlerini tek bir tanıtım kartında birleştirir.

### Öne çıkan özellikler

- `View`, `Text`, `Image` ve `Pressable` bileşenleri
- Konum ve profil ikonları
- İki ayrı buton geri bildirimi
- Kişiselleştirilmiş profil tasarımı
- Konsola özel kullanıcı mesajları

### Ekran görüntüsü

<p align="center">
  <img src="./screenshots/odev2.jpeg" alt="Ödev 2 kişisel tanıtım kartı" width="240">
</p>

[Odev 2 README](./Odev2/README.md) · [Kaynak kod](./Odev2/app/index.jsx)

---

# Ödev 3 — Teknik Destek Yönetim Paneli

**Klasör:** [Odev3](./Odev3)

İki laboratuvar senaryosunu birleştiren yönetim paneli; destek taleplerini özetler, filtreler ve güncel durumlarla birlikte listeler.

### Öne çıkan özellikler

- Toplam, açık, işlemde ve tamamlanan talepler
- `FlatList` ile kaydırılabilir talep listesi
- Duruma göre filtreleme
- Yeni arıza talebi formu
- Kategori ve acil müdahale seçenekleri
- Talep durumunu anında değiştirme
- `useState`, `useMemo` ve `useWindowDimensions`

### Ekran görüntüsü

<p align="center">
  <img src="./screenshots/odev3.jpeg" alt="Ödev 3 teknik destek yönetim paneli" width="300">
</p>

[Odev 3 README](./Odev3/README.md) · [Kaynak kod](./Odev3/app/index.jsx)

---

# Ödev 4 — Akıllı Arıza Talep Yönetimi

**Klasör:** [Odev4](./Odev4)

Arıza kayıtlarını oluşturan, doğrulayan, arayan, filtreleyen, görüntüleyen, silen ve durumlandıran etkileşim odaklı uygulama.

### Öne çıkan özellikler

- Başlık ve açıklama doğrulaması
- En az dört arıza kategorisi
- Benzersiz talep kimliği
- Kısa dokunuşla talep ayrıntısı
- Uzun basma ile silme onayı
- Bekliyor, İşlemde ve Tamamlandı durumları
- Başlık arama ve durum filtresi
- Tamamlanan talep sayısının anlık hesaplanması

### Ekran görüntüsü

<p align="center">
  <img src="./screenshots/Odev4.jpeg" alt="Ödev 4 akıllı arıza yönetimi" width="300">
</p>

[Odev 4 README](./Odev4/README.md) · [Kaynak kod](./Odev4/app/index.jsx)

---

# Ödev 5 — Expo Router Uygulamaları

**Klasör:** [Odev5](./Odev5)

Hafta 5 föyünün üç ayrı senaryosunu tek projede birleştirir: Arıza Takip, Mini Ürün Kataloğu ve Ders Programı.

### Öne çıkan özellikler

- Ortak ana menü
- Expo Router geçişleri
- Dinamik `/ariza/[id]`, `/urun/[id]` ve `/ders/[id]` rotaları
- `FlatList` ile veri listeleri
- `StatusBadge`, `TicketCard`, `ProductCard` ve `CourseCard`
- Hatali kimlikler için kontrollü boş ekranları
- Açık/koyu tema uyumu

### Ekran görüntüsü

<p align="center">
  <img src="./screenshots/odev5.jpeg" alt="Ödev 5 Expo Router uygulamaları" width="300">
</p>

[Odev 5 README](./Odev5/README.md) · [Uygulama menüsü](./Odev5/app/index.jsx)

---

# Ödev 6 — Kampüs Market

**Klasör:** [Odev6](./Odev6)

Yerel ürün verileriyle çalışan; arama, ürün detay, adet seçimi ve ortak sepet state’i sağlayan Kampüs Market uygulaması.

### Öne çıkan özellikler

- Ürün arama
- Görsel, fiyat, açıklama ve stok bilgisi
- Dinamik ürün detay rotası
- Adet artırma ve azaltma
- Context API tabanlı sepet
- Ürün kaldırma ve sepeti boşaltma
- Toplam adet ve tutar hesaplama
- Stokta olmayan ürün durumunun kontrolü

### Ekran görüntüsü

<p align="center">
  <img src="./screenshots/odev6.jpeg" alt="Ödev 6 Kampüs Market" width="300">
</p>

[Odev 6 README](./Odev6/README.md) · [Ürün listesi](./Odev6/app/index.jsx)

---

# Ödev 7 — MORA Atelier

**Klasör:** [Odev7/eticaret-lab](./Odev7/eticaret-lab)

DummyJSON Products API üzerinden ürünleri getiren, ürün detaylarını gösteren ve Context API ile sepet işlemlerini yöneten e-ticaret uygulaması.

### Öne çıkan özellikler

- Ürün listesi ve API veri çekme
- Dinamik ürün detay sayfası
- Loading, hata ve boş veriler
- Ortak sepet bağlamı
- Adet artırma ve azaltma
- Ürün kaldırma onayı
- Indirimli sepet toplamı
- Çoklu ekran ve geri gezinme

### Ekran görüntüsü

<p align="center">
  <img src="./screenshots/odev7.jpeg" alt="Ödev 7 MORA Atelier" width="300">
</p>

[Odev 7 README](./Odev7/eticaret-lab/README.md) · [Ürün listesi](./Odev7/eticaret-lab/app/index.js)

---

# Ödev 8 — Akıllı Kampüs

**Klasör:** [Odev8/akilli-kampus](./Odev8/akilli-kampus)

Kampüsteki sorunları fotoğraf ve konum bilgisiyle kaydeden, cihazda saklayan ve haritada gösteren mobil uygulama.

### Öne çıkan özellikler

- Kamera veya galeriden fotoğraf ekleme; bildirim ve fotoğrafları cihazda kalıcı saklama
- GPS koordinatlarını kaydetme ve mümkünse konumu adrese dönüştürme
- Başlık/açıklama araması, kategori filtreleri ve durum rozetleriyle bildirim listesi
- Bildirim detayında fotoğraf, açıklama, adres, koordinat ve harita işaretçisi
- Durumları Beklemede, İşlemde veya Çözüldü olarak güncelleme
- Kategori renkli Kampüs Haritası ve bildirim istatistik grafikleri

### Ekran görüntüsü

<p align="center">
  <img src="./screenshots/odev8.jpeg" alt="Ödev 8 Akıllı Kampüs ana sayfası, bildirim listesi, haritası ve istatistik özeti" width="300">
</p>

[Odev 8 README](./Odev8/akilli-kampus/README.md) · [Ana sayfa](./Odev8/akilli-kampus/app/index.js)

---

# Ödev 9 — FitTrack

**Klasör:** [Odev9/fittrack](./Odev9/fittrack)<br>
**Web sürümü:** [FitTrack’i GitHub Pages’te aç](https://nurdantahsin.github.io/Mobil-Programlama-Lab-Uygulamalari/Odev9/fittrack/)

Günlük hareketi, antrenmanları ve hedef ilerlemesini takip etmeye yönelik Expo mobil ve web uygulaması. Hesap ve aktivite bilgileri Firebase’de kullanıcıya özel saklanır.

### Öne çıkan özellikler

- Günlük adım, mesafe ve hareket süresi özeti ile adım hedefi ilerlemesi
- Yürüyüş, koşu ve bisiklet için süre başlatma, duraklatma ve devam ettirme
- Aktivite sırasında GPS rotası ve mesafe takibi; desteklenmeyen adım sensörleri için elle adım girişi
- Aktivite geçmişinde kayıtları görüntüleme, düzenleme ve silme
- E-posta ile kayıt, giriş, şifre sıfırlama ve günlük özeti paylaşma
- Toplam aktivite değerleri, son yedi gün grafiği ve kazanılabilir rozetler
- İvmeölçer ve jiroskopun canlı X/Y/Z eksen değerleri
- Profil hedefleri, isteğe bağlı yerel hareket hatırlatması ve örnek verileri yenileme

### Ekran görüntüsü

<p align="center">
  <img src="./screenshots/odev9.jpeg" alt="FitTrack ana sayfası, aktivite geçmişi, istatistikler, rozetler ve sensör ekranları" width="480">
</p>

[Odev 9 README](./Odev9/fittrack/README.md) · [Uygulama kodu](./Odev9/fittrack/app/) · [GitHub Pages web sürümü](https://nurdantahsin.github.io/Mobil-Programlama-Lab-Uygulamalari/Odev9/fittrack/)

## Uygulamaları Çalıştırma

Örneğin Ödev 9'u çalıştırmak için:

```powershell
cd .\Odev9\fittrack
npm install
npx expo start
```

Diğer projeler aynı yapıda çalıştırılır:

```powershell
cd .\Odev2  # veya Odev3, Odev4, Odev5, Odev6, Odev7\eticaret-lab, Odev8\akilli-kampus
npx expo start --clear
```

## Kullanılan Teknolojiler

- React Native
- Expo
- Expo Router
- React Context API
- Safe Area Context
- Ionicons
- FlatList ve TextInput
- DummyJSON Products API
- AsyncStorage
- Expo Location, Sensors ve Notifications
- React Native Maps
- Andika ve Marck Script yazı tipleri
