# FitTrack

FitTrack, Mobil Programlama dersi Odev 9 kapsamında geliştirilen fiziksel aktivite takip uygulamasıdır. Günlük hareketini, antrenmanlarını ve hedeflerine doğru ilerlemeni sade bir arayüzde takip etmeni sağlar.

Arayüz, önceki ödevlerde kullanılan krem, lila ve mor ortak temayı sürdürür. Teal, mercan, kehribar, mavi ve erik tonlarındaki vurgu renkleri kartlarda, grafiklerde ve rozetlerde kontrastlı bir görünüm oluşturur.

## Uygulama ekranları

<table>
  <tr>
    <th align="center">Ana sayfa</th>
    <th align="center">Aktivite geçmişi</th>
  </tr>
  <tr>
    <td align="center"><img src="./screenshots/anasayfa.jpeg" alt="Günlük hareket özeti ve adım hedefi" width="260"></td>
    <td align="center"><img src="./screenshots/aktivite-gecmisi.jpeg" alt="Aktivite kayıtlarını görüntüleme, düzenleme ve silme" width="260"></td>
  </tr>
  <tr>
    <th align="center">İstatistikler</th>
    <th align="center">Konum izni</th>
  </tr>
  <tr>
    <td align="center"><img src="./screenshots/istatistikler.jpeg" alt="Toplam hareket değerleri ve son yedi gün grafiği" width="260"></td>
    <td align="center"><img src="./screenshots/permission.jpeg" alt="Aktivite başlatılırken gösterilen konum izni" width="260"></td>
  </tr>
  <tr>
    <th align="center">Rozetler</th>
    <th align="center">Sensör görünümü</th>
  </tr>
  <tr>
    <td align="center"><img src="./screenshots/rozetler.jpeg" alt="Kazanılan ve kilidi açık rozetler" width="260"></td>
    <td align="center"><img src="./screenshots/sensor.jpeg" alt="İvmeölçer ve jiroskop için canlı eksen değerleri" width="260"></td>
  </tr>
</table>

## Öne çıkan özellikler

- **Günlük özet:** Adım, mesafe ve hareket süresini; günlük adım hedefiyle birlikte görüntüleme.
- **Aktivite takibi:** Yürüyüş, koşu veya bisiklet seçerek süreyi başlatma, duraklatma ve devam ettirme.
- **GPS ve adım sayımı:** Aktivite sırasında rota ve mesafe takibi. Adım sensörü desteklenmiyorsa adım sayısını elle girme.
- **Aktivite geçmişi:** Kayıtları görüntüleme, adım/mesafe değerlerini düzenleme, silme ve mevcut rotayı haritada açma.
- **İstatistikler:** Toplam aktivite, mesafe, adım ve süre değerleriyle son yedi günün hareket grafiği.
- **Rozetler:** Aktivite ve hareket hedeflerine göre açılan rozetler.
- **Sensör görünümü:** İvmeölçer ve jiroskopun X, Y ve Z eksenlerindeki anlık değerleri.
- **Profil ve hatırlatma:** Görünen adı ve günlük adım hedefini düzenleme; isteğe bağlı günlük hareket hatırlatması.

## Başlangıç

### Gereksinimler

- Node.js ve npm
- Expo Go yüklü bir telefon

### Uygulamayı çalıştırma

Depo kök dizininden PowerShell'de:

```powershell
cd .\Odev9\fittrack
npm install
npx expo start
```

Expo Go ile terminalde gösterilen QR kodu okut. Ekran görüntülerindeki örnek aktiviteler ilk açılışta otomatik görünür; örnekleri yeniden yüklemek için **Profil > Örnek verileri yenile** seçeneğini kullan.

## İzinler ve verilerin saklanması

Konum izni yalnızca aktivite takibi başlatıldığında istenir. İzin verilmezse süre takibi kullanılabilir; konum ve mesafe bilgisi alınmaz. Adım sensörü olmayan cihazlarda adım sayısı elle girilebilir. Günlük hatırlatma isteğe bağlıdır ve etkinleştirilirken cihaz bildirim izni sorulur.

Profil, aktiviteler ve rozetler cihazda saklanır. Sensör ekranındaki değerler bilgilendirme amaçlıdır.

## Tasarım sistemi

- **Yazı tipleri:** Başlıklarda Marck Script, gövde metinlerinde Andika.
- **Ana renkler:** Krem `#FFF4DF`, lila `#F7F1FF`, koyu mor `#60356F`.
- **Ek vurgu renkleri:** Teal `#286B63`, mercan `#A04E37`, kehribar `#856015`, mavi `#365F89` ve erik `#875078`; her biri açık pastel zemin rengiyle eşleştirilir.

## Proje yapısı

| Konum | Sorumluluk |
|---|---|
| `app/` | Ana sayfa, aktivite, geçmiş, istatistik, rozet, profil ve sensör ekranları |
| `components/` | Form alanları ve ortak buton |
| `constants/theme.js` | Renk paleti, yazı tipleri ve boşluk değerleri |
| `hooks/` | Aktivite verileri ve antrenman takibi |
| `services/` | Cihazdaki demo verileri, rozetler ve yerel hatırlatmalar |
| `utils/calculations.js` | Aktivite toplamları ve haftalık istatistik hesaplamaları |
