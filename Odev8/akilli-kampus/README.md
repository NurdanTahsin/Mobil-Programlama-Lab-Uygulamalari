# Akıllı Kampüs

Mobil Programlama laboratuvarı için hazırlanan Akıllı Kampüs, kampüs içinde karşılaşılan sorunları fotoğraf ve konum bilgisiyle kaydetmeye yarayan bir React Native uygulamasıdır. Bildirimler cihazda saklanır; sunucu hesabı veya uzak veritabanı kullanılmaz. Arayüzde önceki ödevlerdeki krem, lila ve mor renk paleti sürdürülmüştür.

## Uygulama nasıl çalışır?

1. **Sorunu bildir:** Kısa bir başlık ve açıklama girip uygun kategoriyi seçin.
2. **Fotoğraf ekle:** Cihaz kamerasıyla fotoğraf çekin veya galeriden bir görsel seçin. Kamera kullanımı için izin istenir.
3. **Konumu kaydet:** Uygulama kullanılırken konum izni verin. GPS koordinatları alınır; adres çözümlenebilirse adres de gösterilir. Adres alınamasa bile koordinatlar korunur.
4. **Kaydı takip et:** Bildirim; fotoğraf dosyasıyla birlikte cihazda kalıcı olarak saklanır. Liste ekranından arayabilir, kategoriye göre süzebilir ve ayrıntılarını açabilirsiniz.
5. **Durumu güncelle:** Bildirim ayrıntısında durumu **Beklemede**, **İşlemde** veya **Çözüldü** olarak değiştirebilirsiniz. Ana sayfadaki sayılar ve istatistikler kayıtlarla birlikte güncellenir.

## Özellikler

- **Ana sayfa:** Toplam, beklemede, işlemde ve çözülen bildirim sayılarını gösterir; yeni bildirim, liste, harita ve özet ekranlarına geçiş sağlar.
- **Kamera ve galeri:** Sorunu görselle belgelemek için kameradan fotoğraf çekme veya cihaz galerisinden fotoğraf seçme.
- **GPS ve adres:** İzin verildiğinde enlem-boylamı kaydetme; adres servisi sonuç vermezse koordinatları yine de saklama.
- **Kalıcı yerel kayıt:** Bildirim bilgilerini AsyncStorage'da, görselleri uygulamanın dosya alanında tutma. Uygulama yeniden açıldığında kayıtlar korunur.
- **Arama ve kategori filtresi:** Bildirimleri başlık/açıklamada arama ve Altyapı, Elektrik, İnternet, Temizlik, Donanım veya Diğer kategorisine göre süzme.
- **Bildirim ayrıntısı:** Fotoğrafı, açıklamayı, tarihi, adresi ve koordinatları görüntüleme; harita işaretçisine bakma ve konumu harici harita uygulamasında açma.
- **Durum takibi:** Her bildirimi Beklemede, İşlemde veya Çözüldü durumuna alma. Değişiklikler cihazda saklanır.
- **Kampüs Haritası:** Konum içeren bildirimleri tek haritada gösterme. İşaretçi rengi kategoriye göre değişir; işaretçiye dokunarak bildirimin ayrıntısına gidilir.
- **Kampüs Özeti:** Kategori ve durum dağılımlarını grafik çubuklarıyla, çözülen bildirim oranını ise özet kartıyla gösterme.
- **Dokunsal geri bildirim:** Başarılı kayıt sonrasında cihaz destekliyorsa kısa bir geri bildirim verme.

Temel kayıt ve liste işlemleri internet bağlantısı olmadan da çalışır. Adres çözümleme ve harita görünümü ağ bağlantısı gerektirebilir. Konum ve fotoğraflar cihazda tutulduğu için herkese açık depoya ekran görüntüsü eklemeden önce kişisel bilgiler görünmediğini kontrol edin.

## Ekran Görüntüleri

### Ana sayfa

<p align="center">
  <img src="./screenshots/anasayfa.jpeg" alt="Akıllı Kampüs ana sayfası ve bildirim durumu özeti" width="280">
</p>

### Bildirimlerim

<p align="center">
  <img src="./screenshots/bildiirmler.jpeg" alt="Arama ve kategori filtreleriyle kampüs bildirim listesi" width="280">
</p>

### Kampüs Haritası

<p align="center">
  <img src="./screenshots/harita.jpeg" alt="Kategori renkli bildirim işaretçisinin bulunduğu Kampüs Haritası" width="280">
</p>

### Kampüs Özeti

<p align="center">
  <img src="./screenshots/ozet.jpeg" alt="Bildirimlerin kategori ve duruma göre istatistik grafikleri" width="280">
</p>

## Teknolojiler

JavaScript, React Native, Expo SDK 58, Expo Router, Expo ImagePicker, Expo Location, Expo FileSystem, AsyncStorage, React Native Maps ve Expo Haptics.

## Çalıştırma

```bash
cd Odev8/akilli-kampus
npm install
npx expo start --go --clear
```

Kamera ve gerçek konumu Expo Go yüklü fiziksel bir telefonda deneyin. İlk kullanımda kamera ve konum izinlerini onaylayın. Föydeki test senaryoları için en az üç farklı kategoride bildirim oluşturun.

## Uygulama dosyaları

- `app/index.js` — Ana sayfa ve bildirim istatistikleri
- `app/yeni-bildirim.js` — Bildirim formu, kamera/galeri ve GPS işlemleri
- `app/bildirimler.js` — Aranabilir ve kategoriye göre filtrelenebilir liste
- `app/bildirim/[id].js` — Bildirim ayrıntısı, durum güncelleme, harita ve silme
- `app/kampus-haritasi.js` — Bütün bildirim konumlarının haritası
- `app/istatistik.js` — Kategori ve durum grafikleri
- `utils/storage.js` — AsyncStorage ve fotoğraf dosyası işlemleri

## Fiziksel cihaz test kontrol listesi

- [ ] Kamera ve galeriyle fotoğraf ekleme; fotoğraf seçiminden vazgeçince hatasız kalma
- [ ] Konum izni, koordinat ve adres alma
- [ ] Başlık, açıklama, fotoğraf veya konum eksikken kaydın engellenmesi
- [ ] Uygulama kapatılıp açıldıktan sonra bildirim ve fotoğrafın korunması
- [ ] Liste arama/filtreleme, detay haritası ve harici harita bağlantısı
- [ ] Bildirim durumunu değiştirme ve silme
- [ ] Kampüs haritası ve kategori/durum istatistiklerinin güncel kalması
