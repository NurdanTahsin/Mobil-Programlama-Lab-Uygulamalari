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
- Firebase projesi

### Firebase kurulumu

PowerShell komutlarını depo kök dizininde çalıştır.

1. Firebase Console’da proje oluştur ve bir **Web uygulaması** ekle.
2. **Authentication > Sign-in method** bölümünde **Email/Password** girişini etkinleştir.
3. **Firestore Database** oluştur. `fittrack/firestore.rules` dosyasındaki kuralları Firebase Console’daki Firestore Rules alanına yayımla. Firebase CLI kullanıyorsan:

```powershell
Push-Location .\Odev9\fittrack
firebase login
firebase deploy --only firestore:rules --project <firebase-proje-id>
Pop-Location
```

4. `fittrack/.env.example` dosyasını `.env` olarak kopyala ve Firebase Web uygulamasının ayarlarıyla doldur:

```powershell
Copy-Item .\Odev9\fittrack\.env.example .\Odev9\fittrack\.env
```

`.env` içindeki `EXPO_PUBLIC_FIREBASE_...` alanlarına Firebase uygulama ayarlarını ekle. Bu değerler mobil uygulamada kullanıldığı için istemci yapılandırmasıdır; Firestore kuralları yine de zorunludur. Gerçek parolaları veya yönetici anahtarlarını uygulama dosyalarına ekleme.

### Uygulamayı çalıştırma

```powershell
Set-Location .\Odev9\fittrack
npm install
npx expo start
```

Expo Go ile terminalde gösterilen QR kodu okut. `.env` dosyasını değiştirdikten sonra Expo’yu `npx expo start -c` ile yeniden başlat.

### Kontroller

```powershell
npm test
npm run lint
npm run build
npm run build:web
```

## GitHub Pages

Site adresi: `https://nurdantahsin.github.io/Mobil-Programlama-Lab-Uygulamalari/`

Yayınlamak için:

1. GitHub deposunda **Settings > Pages > Build and deployment > Source** bölümünden **GitHub Actions** seç.
2. **Settings > Secrets and variables > Actions > Variables** altında `.env.example` içindeki altı `EXPO_PUBLIC_FIREBASE_...` değişkenini ekle. Bu Firebase Web istemci ayarları web paketinde herkese açık olacağından gizli yönetici anahtarı kullanma.
3. `nurdantahsin.github.io` alan adını Firebase Authentication’daki **Authorized domains** listesine ekle.
4. Değişiklikleri `main` dalına gönder. `.github/workflows/deploy-fittrack-pages.yml` web sürümünü derleyip GitHub Pages’e yayımlar; dağıtım durumu deponun **Actions** sekmesinde görünür.

İlk dağıtım için bu adımlar ve GitHub Actions çalışması tamamlanmalıdır; sonrasında yukarıdaki depo adresinde FitTrack açılır. Tarayıcıda aktivite kaydı ve hesap girişi kullanılabilir. Rota haritası, sensörler ve yerel hatırlatmalar mobil uygulama özellikleridir.

## İzinler ve verilerin saklanması

Konum izni yalnızca aktivite takibi başlatıldığında istenir. İzin verilmezse süre takibi kullanılabilir; konum ve mesafe bilgisi alınmaz. Adım sensörü olmayan cihazlarda adım sayısı elle girilebilir. Günlük hatırlatma isteğe bağlıdır ve etkinleştirilirken cihaz bildirim izni sorulur.

Profil ve aktiviteler giriş yapan kullanıcının Firestore alanında saklanır. Firestore kuralları her kullanıcının yalnızca kendi verilerine erişmesine izin verir. Rozetler, kullanıcı profilindeki kazanılmış rozetler listesine eklenir. Günlük hatırlatmalar cihazda yerel bildirim olarak planlanır. Sensör ekranındaki değerler bilgilendirme amaçlıdır.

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
| `services/` | Firebase kurulumu, Firestore işlemleri, rozetler ve yerel hatırlatmalar |
| `utils/calculations.js` | Aktivite toplamları ve haftalık istatistik hesaplamaları |
| `firestore.rules` | Kullanıcı verileri için Firestore erişim kuralları |

## Teslim öncesi kullanıcı kontrol listesi

- Firebase projesini oluştur, Email/Password sağlayıcısını etkinleştir ve `.env` değerlerini doldur.
- Firestore’u oluşturup güvenlik kurallarını yayımla.
- İki ayrı e-posta hesabıyla kayıt/giriş yaparak her hesabın yalnızca kendi profilini ve aktivitelerini gördüğünü dene.
- Gerçek telefonda konum izni, rota kaydı, adım sensörü, bildirim izni ve sensör ekranını doğrula. İzin verilmeyen cihaz durumlarını da kontrol et.
- Ekran görüntülerini, kısa kullanım yönergesini ve dersin istediği yapay zekâ kullanım raporunu teslim dosyalarına ekle.
