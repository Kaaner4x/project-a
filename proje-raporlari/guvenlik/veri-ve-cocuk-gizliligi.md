# 🔒 Veri Güvenliği, Çocuk Gizliliği ve Tehdit Modeli Raporu — Püskül / Ritmik Kodlar

**Denetim Tarihi:** 28 Kasım 2026  
**Hedef Kitle:** 7–14 yaş çocuklar (`Views/Shared/_Layout.cshtml:70`) ve gelecek fazda öğretmen/veli kullanıcıları.  
**Kapsam:** İstemci tarafı depolama (`sessionStorage` / `localStorage` / çerezler), çocuk gizliliği mevzuatı uyumu (**KVKK**, **COPPA**, **GDPR-K**), gelecek öğretmen/öğrenci hesapları için kimlik doğrulama ve yetkilendirme hazırlığı, STRIDE tehdit modeli.

---

## 1. Yönetici Özeti

**Püskül / Ritmik Kodlar**, mevcut sürümünde **tasarımla gizlilik (Privacy by Design)** açısından güçlü bir başlangıç noktasına sahiptir: uygulama kullanıcı kaydı istememekte, kişisel veri (PII) toplamamakta, kalıcı çerez veya reklam/analitik SDK'sı kullanmamakta ve öğrenci ilerlemesini yalnızca geçici `sessionStorage` içinde tutmaktadır.

Bununla birlikte çocuklara yönelik bir eğitim platformu olarak üretim öncesi mutlaka giderilmesi gereken **2 Yüksek**, **4 Orta** ve **2 Düşük** seviyeli gizlilik/mimari eksiklik tespit edilmiştir:
- **Google Fonts CDN üzerinden üçüncü tarafa (Google/ABD) çocukların IP adresi ve cihaz bilgilerinin rızasız aktarımı** (`Views/Shared/_Layout.cshtml:9-11`, `wwwroot/css/site.css:2`).
- **KVKK Aydınlatma Metni ve çocuk/veli gizlilik politikasının eksik olması** (`Views/Home/Privacy.cshtml` varsayılan İngilizce ASP.NET Core şablonunda bırakılmış).
- **Gelecek öğretmen/öğrenci hesapları için kimlik doğrulama, rol yetkilendirme (RBAC), veli onayı (VPC) ve veri tabanı güvenlik katmanının henüz tasarlanmamış olması.**

---

## 2. İstemci Tarafı Depolama (`sessionStorage` / `localStorage` / Çerez) Analizi

Kod tabanının tamamında (`wwwroot/js/**/*` ve `Views/**/*`) yapılan tarama sonucunda depolama kullanımı aşağıdaki gibidir:

| Depolama Türü | Kullanım Durumu | Konum ve Anahtarlar | Güvenlik / Gizlilik Değerlendirmesi |
| :--- | :--- | :--- | :--- |
| **`localStorage`** | **Kullanılmıyor ✅** | — | Kalıcı istemci verisi bırakılmıyor (ortak okul bilgisayarları için büyük avantaj). |
| **Çerezler (`document.cookie` / HTTP Cookie)** | **Kullanılmıyor ✅** | — | İzleme çerezi veya oturum çerezi yok (şu an çerez onayı banner'ı gerektirmez). |
| **`sessionStorage`** | **Aktif Kullanım** | `wwwroot/js/progress-manager.js:6` (`puskul_session_progress`) | Yalnızca tamamlanan görev ID'leri (`completed: number[]`) ve kutlama bayrakları (`celebrated: number[]`) tutulur. PII içermez; sekme kapanınca silinir. |
| **`sessionStorage`** | **Aktif Kullanım** | `wwwroot/js/adventure-path.js:231-245` (`puskul_cheer_ch1_shown`, `puskul_cheer_ch2_shown`) | Bölüm kutlama modalı gösterim bayrakları. **`try/catch` koruması eksiktir.** |

### Tespit Edilen İstemci Depolama Bulguları

#### [VG-01] `adventure-path.js` İçinde Korumasız `sessionStorage` Erişimi — **Orta**
- **Kanıt:** `wwwroot/js/adventure-path.js:234-241` (`sessionStorage.getItem(...)`, `sessionStorage.setItem(...)` doğrudan `try/catch` olmadan çağrılıyor).
- **Risk:** Okul laboratuvarlarındaki kısıtlı tarayıcı profilleri, gizli sekmeler veya sandbox iframe ortamlarında `sessionStorage` erişimi `SecurityError` / `QuotaExceededError` fırlatarak Macera Haritası (`AdventurePathUI.init()`) akışını kırabilir. (`progress-manager.js:13-31, 44-48` doğru şekilde `try/catch` kullanırken `adventure-path.js` bunu atlamıştır.)
- **İyileştirme:** Kutlama bayraklarını doğrudan `ProgressManager.hasCelebratedChapter()` / `markChapterCelebrated()` (zaten `progress-manager.js:119-141`'de tanımlı ve `try/catch` korumalı!) üzerinden yönetin.

#### [VG-02] Üretim Kodunda Bırakılmış Geliştirme Kilidi Atlama (Dev Bypass) ve İstemci Güvenilmezliği — **Orta**
- **Kanıt:**
  - `wwwroot/js/progress-manager.js:68-70`: `static isTaskUnlocked(taskId) { return true; }` (*"Geliştirme aşamasında tüm levellar serbestçe açık"*).
  - `wwwroot/js/adventure-path.js:209-213`: Bölüm 2 kapısı herkese koşulsuz açık bırakılmış.
- **Risk:** İstemci tarafındaki `sessionStorage` verisi Tarayıcı Geliştirici Araçları ile kolayca değiştirilebilir. Mevcut eğitim-oyun aşamasında bu düşük etkilidir; ancak gelecekte sertifika, sınıf liderlik tablosu veya öğretmen değerlendirmesi eklendiğinde istemci tarafı tamamlanma durumuna güvenilmesi **bütünlük (Tampering)** açığı doğurur.
- **İyileştirme:** Üretim derlemeleri için görev kilitleme kuralını yapılandırılabilir hâle getirin; öğretmen/öğrenci hesapları devreye alındığında görev tamamlama doğrulamasını sunucu tarafına taşıyın.

---

## 3. Çocuk Gizliliği ve Yasal Uyum (KVKK / COPPA / GDPR-K)

Uygulamanın hedef kitlesi **7–14 yaş** çocuklar (`Views/Shared/_Layout.cshtml:70`) olduğundan, Türkiye'de **6698 sayılı KVKK** (ve Kurul'un çocukların kişisel verilerinin korunmasına ilişkin ilke/rehberleri), AB'de **GDPR Madde 8 (GDPR-K)** ve ABD'de **COPPA (13 yaş altı)** yüksek hassasiyetle uygulanmalıdır.

### Güçlü Yönler
- **Sıfır Kişisel Veri (Zero-PII) Toplama:** Ad, soyad, e-posta, telefon, yaş, konum, fotoğraf veya mikrofon kaydı toplanmamaktadır.
- **Donanım İzinlerinin Kısıtlanması:** `Program.cs:30` (`Permissions-Policy: camera=(), microphone=(), geolocation=()`) kamera, mikrofon ve konum API'lerini tarayıcı düzeyinde kapatmaktadır.
- **Üçüncü Taraf Reklam / Analitik Yokluğu:** Google Analytics, Meta Pixel veya reklam ağı betiği bulunmamaktadır.

### Tespit Edilen Gizlilik ve Uyum Bulguları

#### [VG-03] Google Fonts CDN Üzerinden Üçüncü Tarafa Rızasız IP/Cihaz Verisi Aktarımı — **Yüksek**
- **Kanıt:** `Views/Shared/_Layout.cshtml:9-11` (`https://fonts.googleapis.com`, `https://fonts.gstatic.com`) ve `wwwroot/css/site.css:2` (`@import url('https://fonts.googleapis.com/...')`).
- **Mevzuat Etkisi:**
  - **KVKK m.9 (Yurt Dışına Veri Aktarımı):** Her sayfa açılışında çocuğun IP adresi ve tarayıcı bilgisi (User-Agent) açık rıza veya yeterlilik/standart sözleşme olmaksızın yurt dışındaki Google sunucularına aktarılmaktadır.
  - **GDPR-K m.6 & m.8:** Avrupa mahkeme içtihatları (ör. LG München I, 3 O 17493/20) dinamik Google Fonts CDN çağrısının rızasız IP aktarımı nedeniyle GDPR ihlali olduğuna hükmetmiştir.
  - **COPPA:** 13 yaş altı çocukların IP adresi "kalıcı tanımlayıcı" (persistent identifier) kapsamında kişisel veri sayılır.
- **İyileştirme:** `Baloo 2` ve `Nunito` yazı tiplerini `.woff2` formatında `wwwroot/fonts/` dizinine indirerek **tamamen yerel (self-hosted)** sunun; harici Google bağlantılarının tamamını kaldırın.

#### [VG-04] Gizlilik Politikası ve KVKK Aydınlatma Metninin Eksikliği — **Yüksek**
- **Kanıt:**
  - `Views/Home/Privacy.cshtml:1-6`: Varsayılan İngilizce ASP.NET Core şablon metni durmaktadır (`"Use this page to detail your site's privacy policy."`).
  - `Views/Shared/_Layout.cshtml:62-73`: Altbilgide (footer) `/Home/Privacy` bağlantısı dahi yer almamaktadır.
- **Mevzuat Etkisi:** KVKK m.10 (Veri Sorumlusunun Aydınlatma Yükümlülüğü) ve COPPA doğrudan erişilebilir gizlilik bildirimi gerektirir. Çocuklara ve velilere yönelik veri işleme yapılmadığı (ve yalnızca oturum bazlı `sessionStorage` kullanıldığı) dahi açık, anlaşılır Türkçe ile beyan edilmelidir.
- **İyileştirme:** `Views/Home/Privacy.cshtml` sayfasını hem **veliler/öğretmenler için KVKK Aydınlatma Metni** hem de **7–14 yaş çocukların anlayacağı sade Türkçe gizlilik özeti** içerecek şekilde yeniden yazın ve `_Layout.cshtml` altbilgisinden bağlantı verin.

#### [VG-05] Gelecek Faz İçin Veli Onayı (VPC) ve Yaş Kapısı Tasarım Eksikliği — **Orta**
- **Kanıt:** `PROJE_ANALIZ_VE_GUVENLIK_RAPORU.md:113-116` (Öğretmen Paneli, merkezi veritabanı, seviye paylaşımı) ve `project-a.csproj:11-16` (yorum satırında bekleyen `Dapper 2.1.66`, `Npgsql 9.0.3`).
- **Risk:** Öğrenci hesabı veya kullanıcı üretimi içerik (seviye paylaşımı) eklendiğinde, 13/14 yaş altı çocukların kişisel verilerini veli onayı (Verifiable Parental Consent) olmadan toplamak doğrudan COPPA/GDPR-K/KVKK ihlaline yol açar.
- **İyileştirme:** Hesap sistemini **"Takma Ad + Sınıf Kodu"** (PII gerektirmeyen anonim öğrenci kimliği) üzerine kurun; ad/e-posta toplanacaksa okul/öğretmen veya veli doğrulama akışı (KVKK açık rıza + silme/erişim hakları) olmadan üretime almayın.

#### [VG-06] Sunucu Erişim Loglarında IP Saklama ve Maskeleme Politikasının Belirsizliği — **Düşük**
- **Kanıt:** `appsettings.json:1-9`, `Controllers/HomeController.cs:9, 30`.
- **İyileştirme:** Üretim ters vekil (Nginx/IIS/Cloudflare) ve uygulama loglarında çocuk kullanıcıların IP adreslerini anonimleştirin (son oktet maskeleme) ve kısa saklama süresi (ör. 30 gün) belirleyin.

---

## 4. Gelecek Öğretmen / Öğrenci Hesapları İçin Kimlik Doğrulama ve Yetkilendirme Hazırlığı

Mevcut kod tabanında `Program.cs:37` yalnızca `app.UseAuthorization();` çağrısı yapmakta; herhangi bir kimlik doğrulama şeması, oturum yönetimi, rol tanımı veya veri erişim katmanı bulunmamaktadır. `project-a.csproj:11-16` incelendiğinde ileride **PostgreSQL + Dapper** kullanılacağı görülmektedir.

| Güvenlik Alanı | Mevcut Durum | Gelecek Faz İçin Zorunlu Mimari Standart |
| :--- | :--- | :--- |
| **Kimlik Doğrulama (AuthN)** | Yok (`AddAuthentication` tanımsız). | Öğretmenler için ASP.NET Core Identity + Argon2id/PBKDF2 parola karma + isteğe bağlı TOTP MFA; öğrenciler için PII'sız **Sınıf Kodu + Takma Ad + Görsel/PIN** veya okul SSO (EBA/MEB). |
| **Oturum Çerezleri** | Yok. | `HttpOnly = true`, `Secure = CookieSecurePolicy.Always`, `SameSite = SameSiteMode.Lax` (veya `Strict`), kısa oturum ömrü (okul bilgisayarları için `SlidingExpiration` sınırlı, ör. 45 dk). |
| **Yetkilendirme (AuthZ / RBAC)** | Yalnızca boş `UseAuthorization()`. | `Student`, `Teacher`, `Admin` rolleri; kaynak tabanlı yetkilendirme (`IAuthorizationHandler`) ile öğretmenlerin yalnızca **kendi sınıflarındaki** öğrencileri görmesi (**IDOR önleme**). |
| **Veri Erişimi (Dapper / Npgsql)** | Yorum satırında (`project-a.csproj:13-14`). | Yalnızca parametreli SQL sorguları (`@UserId`), en az yetkili DB kullanıcısı, bağlantı dizesinin `User Secrets` / ortam değişkeni / Key Vault'ta saklanması (asla `appsettings.json`'a yazılmaması). |
| **Kaba Kuvvet & Hız Sınırlama** | Yok (`AddRateLimiter` tanımsız). | Giriş ve sınıf kodu deneme uç noktalarında IP + hesap bazlı `RateLimiter` ve hesap kilitleme (`Lockout`). |
| **CSRF Koruması** | Global filtre yok. | `AutoValidateAntiforgeryTokenAttribute` global kaydı ve tüm durum değiştiren `POST/PUT/DELETE` işlemlerinde zorunlu antiforgery doğrulaması. |
| **Kullanıcı Üretimi İçerik (Seviye Paylaşımı)** | Henüz yok. | Sıkı JSON şema doğrulaması (izin verilen blok türleri beyaz listesi), serbest metin alanlarının kısıtlanması (siber zorbalık / PII paylaşımı önleme) ve DOM'da yalnızca `textContent` kullanımı. |

---

## 5. Tehdit Modeli (STRIDE Yaklaşımı)

Aşağıdaki tehdit modeli hem **Mevcut Durum (Faz 1 — Durumsuz)** hem de **Planlanan Faz (Faz 2 — Öğretmen/Öğrenci Hesapları + PostgreSQL + Seviye Paylaşımı)** için hazırlanmıştır.

| STRIDE Kategorisi | Tehdit Senaryosu | Kapsam | Şiddet | Mevcut Durum / Açık | Önerilen Azaltım (Mitigation) |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **S — Spoofing** (Kimlik Taklidi) | Öğrencinin başka bir öğrencinin veya öğretmenin hesabına/sınıf koduna sızması | Faz 2 | **Yüksek** | Kimlik doğrulama ve rate limiting henüz yok. | Öğretmenlerde güçlü parola + MFA; sınıf kodlarında yüksek entropi + `AddRateLimiter` + lockout. |
| **T — Tampering** (Veri Kurcalama) | Öğrencinin `sessionStorage` (`puskul_session_progress`) değiştirerek tüm görevleri tamamlanmış göstermesi | Faz 1 & 2 | **Orta** | `progress-manager.js` tamamen istemci tarafında; `isTaskUnlocked` daima `true`. | Faz 1'de kabul edilebilir; Faz 2'de görev tamamlama doğrulamasını sunucu tarafına taşıyın. |
| **T — Tampering / XSS** | Paylaşılan bir atölye bloğu şablonunun `workshop.js` `innerHTML` üzerinden kötücül JS çalıştırması | Faz 1 & 2 | **Yüksek** | `workshop.js:290-337` `innerHTML` ve inline `onclick` kullanıyor; CSP yok. | `createElement` + `textContent` dönüşümü, sıkı CSP (`script-src 'self'`), blok şeması doğrulaması. |
| **R — Repudiation** (İnkar) | Öğretmen panelinde öğrenci verisi/notu değiştirildiğinde kimin yaptığının izlenememesi | Faz 2 | **Orta** | Denetim kaydı (audit log) mekanizması yok. | Öğretmen/yönetici kritik işlemleri için değiştirilemez denetim günlüğü (PII minimize edilmiş). |
| **I — Information Disclosure** (Bilgi Sızıntısı) | Google Fonts CDN üzerinden çocukların IP/cihaz bilgisinin üçüncü tarafa sızması; üretimde `Error.cshtml` teknik detay göstermesi | Faz 1 | **Yüksek** | `_Layout.cshtml:9-11`, `site.css:2` harici Google Fonts; `Error.cshtml:16-25` geliştirici yönergesi. | Fontları `wwwroot/fonts/` altında yerel barındırın; sade Türkçe hata sayfası kullanın. |
| **I — Information Disclosure (IDOR)** | Bir öğretmenin veya öğrencinin URL'deki sınıf/öğrenci ID'sini değiştirerek başka öğrencilerin ilerlemesini görmesi | Faz 2 | **Kritik (Faz 2)** | Henüz veritabanı/hesap yok; gelecekte en yüksek riskli sınıf. | Tahmin edilemez UUID/GUID kullanımı + her sorguda `TeacherId == CurrentUserId` kaynak yetkilendirmesi. |
| **D — Denial of Service** (Hizmet Engelleme) | Atölyede derin iç içe döngülerle tarayıcıyı kilitleme veya Web Audio API ile aşırı yüksek frekanslı/sürekli ses üretme | Faz 1 | **Düşük** | `workshop.js:438` 1000 adım koruması mevcut ✅; ancak `audio-engine.js` frekans clamping eksik. | `audio-engine.js`'e `[130, 2000]` Hz frekans sınırı ve eşzamanlı osilatör limiti ekleyin. |
| **E — Elevation of Privilege** (Yetki Yükseltme) | `AllowedHosts: "*"` veya eksik CSRF/RBAC nedeniyle normal bir öğrencinin öğretmen işlemlerini tetiklemesi | Faz 2 | **Yüksek (Faz 2)** | `appsettings.json:8` `AllowedHosts: "*"`; global antiforgery ve RBAC tanımlı değil. | `AllowedHosts` kısıtlaması, `AutoValidateAntiforgeryTokenAttribute`, `[Authorize(Roles = "Teacher")]` ve katı CORS/CSP politikası. |

---

## 6. Öncelikli Eylem Planı (Çocuk Gizliliği & Güvenli Büyüme)

1. **Üretim Öncesi Zorunlu (Faz 1):**
   - `Baloo 2` ve `Nunito` yazı tiplerini yerel barındırarak (`wwwroot/fonts/`) Google Fonts CDN çağrılarını tamamen kaldırın (`_Layout.cshtml:9-11`, `site.css:2`).
   - `Views/Home/Privacy.cshtml` sayfasını Türkçe KVKK Aydınlatma Metni ve çocuk dostu gizlilik özetiyle doldurun; `_Layout.cshtml` altbilgisine bağlantısını ekleyin.
   - `adventure-path.js:231-245` içindeki korumasız `sessionStorage` çağrılarını `ProgressManager` üzerinden `try/catch` korumalı hâle getirin.
2. **Hesap ve Veritabanı Fazına Geçmeden Önce (Faz 2 Ön Koşulları):**
   - Öğrenciler için PII gerektirmeyen **Sınıf Kodu + Takma Ad** mimarisini benimseyin; PII toplanacaksa veli/okul doğrulama (VPC) ve KVKK silme/erişim akışlarını tasarım dokümanına ekleyin.
   - `Program.cs`'de `AddAuthentication`, `AddAuthorization` (RBAC + kaynak bazlı IDOR koruması), `AddRateLimiter` ve `AutoValidateAntiforgeryTokenAttribute` altyapısını kurun.
   - PostgreSQL/Dapper geçişinde yalnızca parametreli sorgular, `User Secrets` / ortam değişkeni tabanlı bağlantı dizeleri ve şifreli oturum çerezleri (`HttpOnly`, `Secure`, `SameSite`) zorunlu kılın.
