# 🛡️ Uygulama Güvenliği Denetim Raporu — Püskül / Ritmik Kodlar

**Denetim Tarihi:** 28 Kasım 2026  
**Kapsam:** `Program.cs`, `appsettings*.json`, `project-a.csproj`, `Controllers/*`, `Models/*`, `Views/**/*`, `wwwroot/js/**/*`, `wwwroot/css/*`, `wwwroot/lib/**/*`, `wwwroot/img/*.svg` ve mevcut `PROJE_ANALIZ_VE_GUVENLIK_RAPORU.md` ile fark (delta) analizi.  
**Teknoloji Yığını:** ASP.NET Core MVC (.NET 10.0), HTML5 Canvas 2D, Web Audio API, Bootstrap 5.3.3, PixiJS 7.4.2 (yüklü ancak kullanılmıyor), jQuery 3.7.1 (diskte mevcut ancak yüklenmiyor).

---

## 1. Yönetici Özeti ve Risk Dağılımı

**Püskül / Ritmik Kodlar**, 7–14 yaş grubuna yönelik, sunucu tarafında durumsuz (stateless) çalışan ve yalnızca `GET` rotaları sunan bir ASP.NET Core MVC eğitim uygulamasıdır. Mevcut aşamada veritabanı, kimlik doğrulama veya kullanıcı girdisi kabul eden `POST` uç noktaları bulunmadığından **kritik** seviyede uzaktan kod yürütme (RCE) veya SQL enjeksiyonu yüzeyi yoktur.

Buna karşın denetim sonucunda **1 Yüksek**, **5 Orta** ve **6 Düşük** seviyeli güvenlik/sertleştirme bulgusu tespit edilmiş; ayrıca mevcut `PROJE_ANALIZ_VE_GUVENLIK_RAPORU.md` dokümanındaki bazı güvenlik iddialarının kod tabanıyla **tam örtüşmediği** kanıtlanmıştır.

| Şiddet | Sayı | Öne Çıkan Bulgular |
| :--- | :---: | :--- |
| **Kritik** | 0 | Mevcut stateless mimaride kritik uzaktan sömürülebilir açık tespit edilmedi. |
| **Yüksek** | 1 | `Content-Security-Policy` (CSP) başlığının tamamen eksik olması ve 89 satır içi `onclick=` / inline `<script>` nedeniyle sıkı CSP uygulanamaması. |
| **Orta** | 5 | `workshop.js` içinde `innerHTML` tabanlı DOM-XSS yüzeyi; `appsettings.json` içinde `AllowedHosts: "*"`; HSTS'nin varsayılan 30 günle sınırlı kalması; harici Google Fonts CDN bağımlılığı ve SRI eksikliği; kullanılmayan PixiJS v7.4.2'nin tüm sayfalarda yüklenmesi. |
| **Düşük** | 6 | `Headers.Append` kaynaklı mükerrer başlık riski; eksik COOP/CORP ve `Server` başlığı; `UseStaticFiles()` + `MapStaticAssets()` çift kaydı; üretim `Error.cshtml` şablon sızıntısı; kullanılmayan jQuery/validation ve 24 `.map` dosyası; `audio-engine.js` frekans sınır eksikliği ve CSRF global korumasının tanımsız olması. |

---

## 2. Güçlü Yönler (Mevcut Güvenlik Kontrolleri)

1. **Otomatik Razor HTML Kodlaması ve Sıfır `@Html.Raw` Kullanımı:**  
   `Views/` altındaki tüm Razor görünümlerinde `@Html.Raw` çağrısı bulunmamaktadır. `Views/Task/Index.cshtml:3,18,65` ve `Views/Chapter/Index.cshtml:6,94,100` gibi noktalarda model özellikleri Razor tarafından otomatik olarak HTML-encode edilmektedir. JavaScript içine gömülen `@Model.Id` (`Views/Task/Index.cshtml:361`) ve `@chapterId` (`Views/Chapter/Index.cshtml:200`) yalnızca `int` tipindedir.
2. **Temel HTTP Güvenlik Başlıkları Ara Katmanı:**  
   `Program.cs:25-32` içinde `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin` ve `Permissions-Policy: camera=(), microphone=(), geolocation=()` başlıkları statik dosyalar dahil tüm yanıtlar için eklenmektedir.
3. **Sıkı Rota Parametresi Doğrulaması:**  
   `Controllers/TaskController.cs:8-25` ve `Controllers/ChapterController.cs:8-22` rota kısıtları (`{id:int}`) ve dinamik depo doğrulaması (`TaskRepository.GetById`, `validChapters.Contains`) ile geçersiz parametrelerde güvenli varsayılanlara yönlendirme yapar; kullanıcı girdisini doğrudan yansıtmaz (reflected XSS yok).
4. **Atölye Sonsuz Döngü Koruması:**  
   `wwwroot/js/workshop.js:438-443` içinde `stepExecutionCount > 1000` kontrolü ile iç içe döngülerden kaynaklı tarayıcı donması (Client-Side DoS) sınırlandırılmıştır.
5. **Temiz SVG Varlıkları ve `eval` Yokluğu:**  
   `wwwroot/img/*.svg` dosyalarında gömülü `<script>`, `onload`/`onerror` olay işleyici veya harici URL referansı bulunmamaktadır. Uygulama kendi JS dosyalarında (`wwwroot/js/**/*`) `eval()`, `new Function()` veya `document.write()` kullanmamaktadır.

---

## 3. Tespit Edilen Bulgular ve Eksiklikler

### 3.1 HTTP Güvenlik Başlıkları ve Sunucu Sertleştirme

#### [UG-01] `Content-Security-Policy` (CSP) Başlığının Eksikliği ve Satır İçi Kod Bağımlılığı — **Yüksek**
- **Kanıt:**
  - `Program.cs:25-32`: Güvenlik başlıkları ara katmanında `Content-Security-Policy` hiç tanımlanmamıştır.
  - `Views/Shared/_Layout.cshtml:84-121`, `Views/Chapter/Index.cshtml:198-203`, `Views/Task/Index.cshtml:359-363`, `Views/Workshop/Index.cshtml:238-242`: Satır içi `<script>` blokları.
  - `Views/Task/Index.cshtml:71-262`, `Views/Workshop/Index.cshtml:158-226`, `wwwroot/js/workshop.js:295-325`: Toplam **89 adet** satır içi `onclick="..."` olay işleyicisi.
- **Risk:** CSP eksikliği, ileride oluşabilecek herhangi bir XSS açığında saldırgan betiklerinin veya yetkisiz üçüncü taraf kaynaklarının tarayıcıda engelsiz çalışmasına olanak tanır. Mevcut 89 `onclick=` işleyicisi ve satır içi `<script>` blokları nedeniyle `'unsafe-inline'` olmadan sıkı bir CSP devreye alınamamaktadır.
- **İyileştirme:**
  1. Tüm satır içi `onclick="..."` niteliklerini `data-action` / `addEventListener` yapısına taşıyın.
  2. Satır içi `<script>` bloklarını harici `.js` dosyalarına çıkarın veya istek başına kriptografik `nonce` üretin.
  3. `Program.cs` içerisine başlangıçta `Content-Security-Policy-Report-Only`, doğrulama sonrası zorunlu `Content-Security-Policy` ekleyin:
     ```csharp
     context.Response.Headers["Content-Security-Policy"] =
         "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self';";
     ```

#### [UG-02] `AllowedHosts: "*"` ile Host Header Injection Riski — **Orta**
- **Kanıt:** `appsettings.json:8` (`"AllowedHosts": "*"`).
- **Risk:** Üretim ortamında gelen `Host` başlığı doğrulanmadığından ters vekil (reverse proxy) yanlış yapılandırıldığında önbellek zehirlenmesi (cache poisoning) veya ileride eklenecek şifre sıfırlama/veli onayı bağlantılarında alan adı manipülasyonu (Host Header Injection) oluşabilir.
- **İyileştirme:** `appsettings.Production.json` oluşturun ve `AllowedHosts` değerini yalnızca üretim alan adlarıyla sınırlayın (ör. `"puskul.okul.edu.tr;www.puskul.okul.edu.tr"`).

#### [UG-03] HSTS Yapılandırmasının Varsayılan Değerlerle Bırakılması — **Orta**
- **Kanıt:** `Program.cs:18-19` (`app.UseHsts();` — varsayılan `MaxAge = 30 gün`, `IncludeSubDomains = false`, `Preload = false`).
- **Risk:** 30 günlük kısa süre ve alt alan adı kapsamaması, okul/kamu Wi-Fi ağlarında SSL stripping (HTTPS düşürme) saldırılarına karşı korumayı zayıflatır.
- **İyileştirme:** `Program.cs`'de `builder.Services.AddHsts(options => { options.MaxAge = TimeSpan.FromDays(365); options.IncludeSubDomains = true; options.Preload = true; });` yapılandırmasını ekleyin.

#### [UG-04] `Headers.Append` Kullanımı ve Hata Akışında Mükerrer Başlık Riski — **Düşük**
- **Kanıt:** `Program.cs:17, 25-32`. `UseExceptionHandler("/Home/Error")` hata durumunda boru hattını yeniden yürütür; `Headers.Append(...)` kullanıldığı için güvenlik başlıkları yanıta iki kez eklenebilir.
- **İyileştirme:** `context.Response.Headers.Append(...)` yerine idempotent atama (`context.Response.Headers["X-Frame-Options"] = "SAMEORIGIN";`) veya `OnStarting` kancası kullanın.

#### [UG-05] Eksik Modern İzolasyon Başlıkları ve Kestrel `Server` Başlığı — **Düşük**
- **Kanıt:** `Program.cs:7-32`. `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` tanımlı değil; `builder.WebHost.ConfigureKestrel(o => o.AddServerHeader = false);` ayarlanmamış. `Permissions-Policy` yalnızca `camera, microphone, geolocation` kısıtlıyor (`payment=(), usb=(), interest-cohort=()` yok).
- **İyileştirme:** Kestrel `AddServerHeader = false` yapın; `COOP: same-origin`, `CORP: same-origin` ekleyin ve `Permissions-Policy` kapsamını genişletin.

#### [UG-06] `UseStaticFiles()` ve `MapStaticAssets()` Çift Kaydı — **Düşük**
- **Kanıt:** `Program.cs:34` (`app.UseStaticFiles();`) ve `Program.cs:39, 44` (`app.MapStaticAssets();`, `.WithStaticAssets();`).
- **Risk:** .NET 9/10 ile gelen `MapStaticAssets()` sıkıştırılmış/parmak izli statik sunum sağlarken öncesinde `UseStaticFiles()` çağrılması tüm statik istekleri erken yakalayarak `MapStaticAssets()` optimizasyonunu ve güvenlik/önbellek tutarlılığını gölgeleyebilir.
- **İyileştirme:** Yalnızca `MapStaticAssets()` kullanın veya statik dosya başlıklarını tek bir stratejiyle yönetin.

#### [UG-07] Üretim Hata Sayfasında İngilizce Geliştirici Talimatları — **Düşük**
- **Kanıt:** `Views/Shared/Error.cshtml:16-25` (`ASPNETCORE_ENVIRONMENT`, `Development Mode` yönergeleri).
- **Risk:** Üretimde bir istisna oluştuğunda çocuk kullanıcılara İngilizce teknik ortam değişkeni yönergesi ve `RequestId` gösterilir (hem teknoloji parmak izi sızıntısı hem `GEMINI.md` Türkçe arayüz kuralına aykırılık).
- **İyileştirme:** `Development Mode` bloğunu kaldırın ve çocuklara uygun sade Türkçe bir hata sayfası sunun.

---

### 3.2 Razor ve JavaScript Katmanında XSS, CSRF ve Enjeksiyon Yüzeyi

#### [UG-08] `workshop.js` İçinde `innerHTML` ve Dinamik `onclick` Tabanlı DOM-XSS Yüzeyi — **Orta**
- **Kanıt:**
  - `wwwroot/js/workshop.js:290-298`: `banner.innerHTML` içine `${activeLoop.label}` ve `onclick="window.atolye.toggleLoopActive('${activeLoop.id}')"` doğrudan ekleniyor.
  - `wwwroot/js/workshop.js:309-337`: `div.innerHTML` içine `${block.icon}`, `${block.label}`, `${block.id}` doğrudan şablon dizgesiyle gömülüyor.
  - Ek teknik bulgu: `workshop.js:295, 311-314, 323, 325` içinde `window.atolye.*` çağrılırken, `Views/Workshop/Index.cshtml:240` örneği `window.workshop = new WorkshopEngine();` olarak atamaktadır (işlevsel kopukluk).
- **Risk:** Mevcut sürümde değerler sayfadaki sabit `.palette-block` `data-*` niteliklerinden geldiği için anlık sömürülebilirlik düşüktür. Ancak yol haritasındaki *"Kendi Görevini Oluştur / Paylaş"* veya dışarıdan JSON/URL ile blok programı yükleme özelliği eklendiği anda bu noktalar **doğrudan DOM/Stored XSS** açığına dönüşecektir.
- **İyileştirme:** `innerHTML` yerine `document.createElement()` ve `textContent` kullanın; tüm buton olaylarını `addEventListener` ile bağlayın.

#### [UG-09] Global CSRF (Antiforgery) Korumasının Yapılandırılmamış Olması — **Düşük**
- **Kanıt:** `Program.cs:10` (`builder.Services.AddControllersWithViews();`). `Controllers/*` altında henüz `POST/PUT/DELETE` eylemi bulunmamaktadır.
- **Risk:** Mevcut durumda aktif CSRF açığı yoktur; ancak öğretmen/öğrenci hesapları veya ilerleme kaydetme uç noktaları eklendiğinde `[ValidateAntiForgeryToken]` unutulması riski yüksektir.
- **İyileştirme:** `AddControllersWithViews(o => o.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()))` ile savunmayı baştan varsayılan (secure-by-default) hâle getirin.

#### [UG-10] `audio-engine.js` Frekans Sınırlandırması Eksikliği ve `volume = 0` Hatası — **Düşük**
- **Kanıt:**
  - `wwwroot/js/audio-engine.js:79-88`: `getFrequency(noteOrFreq)` herhangi bir sayısal frekansı (ör. `99999` veya negatif değer) sınırlamadan döndürür; `playPop(freq)` (`audio-engine.js:272`) da frekansı doğrulamaz.
  - `wwwroot/js/audio-engine.js:99`: `Number(volume) || 0.38` ifadesi `volume = 0` geçildiğinde `0.38` değerine düşer (falsy hatası).
- **İyileştirme:** Frekansı insan işitme/güvenli eğitim aralığına (ör. `[130, 2000]` Hz) sıkıştırın (`clamp`) ve `volume` için `Number.isFinite(Number(volume))` kontrolü kullanın.

---

### 3.3 Statik Varlıklar ve Üçüncü Taraf Kütüphaneler

| Varlık / Kütüphane | Konum | Sürüm | Durum ve Güvenlik Değerlendirmesi |
| :--- | :--- | :--- | :--- |
| **Google Fonts** | `Views/Shared/_Layout.cshtml:9-11` ve `wwwroot/css/site.css:2` | Dinamik CSS2 | **[Orta]** İki ayrı yerden mükerrer harici çağrı; SRI (Subresource Integrity) yok; harici CDN kesintisi/ele geçirilmesi ve çocuk gizliliği (IP sızıntısı) riski. |
| **PixiJS** | `wwwroot/lib/pixi/pixi.min.js`, `_Layout.cshtml:78` | `v7.4.2` | **[Orta]** Tüm sayfalarda yükleniyor ancak hiçbir görevde veya atölyede kullanılmıyor. `pixi-engine.js:23` içinde `!typeof PIXI === 'undefined'` mantık hatası var. Ayrıca PixiJS v7 bazı yapılarda strict CSP ile (`unsafe-eval`) çakışır. |
| **Bootstrap** | `wwwroot/lib/bootstrap/dist/` | `v5.3.3` | **[Düşük]** 5.3.x dalında güncel; ancak 24 adet `.map` kaynak haritası ve küçültülmemiş geliştirme dosyaları `wwwroot/lib/` içinde yayına açık. |
| **jQuery & Validation** | `wwwroot/lib/jquery/`, `jquery-validation/`, `jquery-validation-unobtrusive/` | `jQuery 3.7.1`, `Validate 1.21.0` | **[Düşük]** `_Layout.cshtml` içinde hiç yüklenmiyor; yalnızca `_ValidationScriptsPartial.cshtml`'de referanslı. Kullanılmayan kütüphaneler saldırı yüzeyini gereksiz büyütür. |
| **SVG Maskotlar** | `wwwroot/img/*.svg` (8 dosya) | Yerel | **Temiz ✅** Gömülü betik, olay işleyici veya dış URL bulunmadı. |

#### [UG-11] Harici Google Fonts Bağımlılığı ve Çift Yükleme — **Orta**
- **Kanıt:** `Views/Shared/_Layout.cshtml:9-11` (`<link href="https://fonts.googleapis.com/...">`) ve `wwwroot/css/site.css:2` (`@import url('https://fonts.googleapis.com/...')`).
- **İyileştirme:** `Baloo 2` ve `Nunito` yazı tiplerini (`.woff2`) `wwwroot/fonts/` klasörüne indirerek yerel (self-hosted) sunun ve her iki harici bağlantıyı kaldırın.

#### [UG-12] Kullanılmayan PixiJS v7.4.2'nin Her Sayfada Yüklenmesi — **Orta**
- **Kanıt:** `Views/Shared/_Layout.cshtml:78, 82` ve `wwwroot/js/pixi-engine.js:23`.
- **İyileştirme:** Aktif olarak kullanılmayan `pixi.min.js` ve `pixi-engine.js` dosyalarını `_Layout.cshtml`'den kaldırın (YAGNI / saldırı yüzeyi küçültme); ileride gerçekten ihtiyaç duyulursa yalnızca ilgili sayfada yükleyin ve `pixi-engine.js:23` koşulunu `if (typeof PIXI === 'undefined')` olarak düzeltin.

#### [UG-13] Kullanılmayan jQuery Paketleri ve 24 Adet `.map` Dosyasının Sunulması — **Düşük**
- **Kanıt:** `wwwroot/lib/jquery/`, `wwwroot/lib/jquery-validation*`, `wwwroot/lib/bootstrap/dist/**/*.map` (toplam 24 `.map` dosyası).
- **İyileştirme:** Üretim derlemesinde `.map` dosyalarını ve kullanılmayan kütüphaneleri dışlayın (`.csproj` `<Content Remove="wwwroot\lib\**\*.map" />`).

---

## 4. `PROJE_ANALIZ_VE_GUVENLIK_RAPORU.md` ile Fark (Delta) Analizi

Mevcut [PROJE_ANALIZ_VE_GUVENLIK_RAPORU.md](file:///c:/Users/Emir/Desktop/project-a/PROJE_ANALIZ_VE_GUVENLIK_RAPORU.md) (27 Kasım 2026) dokümanındaki güvenlik ve mimari beyanları, kaynak kodla satır satır karşılaştırılmıştır:

| Konu | Eski Rapordaki İddia (`PROJE_ANALIZ_VE_GUVENLIK_RAPORU.md`) | Kod Tabanındaki Doğrulanmış Gerçek (Delta) | Değerlendirme |
| :--- | :--- | :--- | :--- |
| **HTTP Güvenlik Başlıkları** | Satır 28, 60–64, 92: *"Güvensiz HTTP Başlıkları bertaraf edilmiştir / Düzeltildi ✅"* | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` eklenmiş; ancak **CSP tamamen eksik**, `Headers.Append` tekrar riski taşıyor, HSTS yalnızca 30 gün ve `AllowedHosts: "*"` açık. | **Kısmen Doğru / Eksik ⚠️** |
| **DOM-XSS Koruması** | Satır 28, 67: *"XSS bertaraf edilmiştir... `textContent` ve güvenli şablon kullanımı"* | `tasks.js` ve `adventure-path.js` güvenli (`textContent`), ancak `wwwroot/js/workshop.js:290-337` hâlâ **`innerHTML` ve inline `onclick`** içine dinamik alanlar gömüyor. | **Çelişkili / Açık ❌** |
| **Prototype Pollution** | Satır 28, 66: *"Prototype Pollution bertaraf edilmiştir / prototip kirlenmesi kontrolleri"* | `wwwroot/js/progress-manager.js:18` yalnızca `JSON.parse(raw)` yapıyor; açık `__proto__`/`constructor` filtresi yok (ancak nesne birleştirme yapılmadığı için fiili istismar yüzeyi oluşmuyor). | **Abartılı İfade ⚠️** |
| **TaskRepository İmmutability** | Satır 44, 91: *"`Tasks.ToList()` ile immutable klon dönmesi sağlandı"* | `Models/TaskModel.cs:440, 444`: `ToList()` yalnızca **sığ kopya (shallow copy)** döner; içindeki `TaskModel` nesneleri mutable'dır (`GetById` doğrudan referansı döner). | **Teknik Hata ⚠️** |
| **Audio Engine Clamping** | Satır 50, 95: *"ses süresi `[0.05, 10]` saniye ve frekans sınırları devrededir"* | `wwwroot/js/audio-engine.js:79-101`: Süre alt sınırı `0.1` sn; **frekans clamping hiç yok**; `volume=0` geçildiğinde `|| 0.38` hatasıyla ses açılıyor. | **Çelişkili ❌** |
| **Görev Sayısı** | Satır 40: *"1'den 20'ye görevler"* | `Models/TaskModel.cs:419-437` ve `Views/Task/Index.cshtml:18`: Uygulamada **22 görev** bulunmaktadır (2. Bölüm 11–22). | **Güncel Değil ℹ️** |

---

## 5. Önceliklendirilmiş İyileştirme Yol Haritası

1. **Hemen (Öncelik 1 — Yüksek):** `Views/` ve `workshop.js` içindeki 89 satır içi `onclick=` ve inline `<script>` bloğunu kaldırıp `addEventListener` yapısına geçin; ardından `Program.cs`'de sıkı `Content-Security-Policy` başlığını etkinleştirin.
2. **Kısa Vadede (Öncelik 2 — Orta):**
   - `wwwroot/js/workshop.js:290-337` içindeki `innerHTML` kullanımlarını `createElement` + `textContent` ile değiştirin (`window.atolye` -> `window.workshop` hatasını da giderin).
   - Google Fonts'u (`Baloo 2`, `Nunito`) `wwwroot/fonts/` altında yerel barındırın (`_Layout.cshtml:9-11` ve `site.css:2` kaldırılsın).
   - Kullanılmayan `pixi.min.js` ve `pixi-engine.js` dosyalarını `_Layout.cshtml`'den çıkarın.
   - `appsettings.Production.json` içinde `AllowedHosts` kısıtlayın ve `AddHsts` süresini 365 güne çıkarın.
3. **Orta Vadede (Öncelik 3 — Düşük):** `Headers.Append` yerine indeksleyici atama, `AddServerHeader = false`, `COOP/CORP` başlıkları, Türkçe `Error.cshtml`, `.map` ve kullanılmayan `wwwroot/lib/jquery*` temizliği, `AutoValidateAntiforgeryTokenAttribute` global kaydı ve `audio-engine.js` frekans clamping düzeltmesi.
