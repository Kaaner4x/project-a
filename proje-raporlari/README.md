# 📊 Püskül (Ritmik Kodlar) — Kapsamlı Teknik & Ürün Denetim Raporları Ana İndeksi

**Proje:** Püskül / Ritmik Kodlar (`project-a` — ASP.NET Core .NET 10 MVC)  
**Hedef Kitle:** 7–14 Yaş Çocuklar (İlkokul & Ortaokul) + Gelecek Fazda Öğretmenler/Veliler  
**Denetim Tarihi:** 28 Kasım 2026  
**Denetim Kapsamı:** 6 Disiplin · 12 Uzman Raporu · Tam Kod Tabanı, Müfredat, Güvenlik, Altyapı ve Kalite Doğrulaması

---

## 🎯 1. Yönetici Özeti (Executive Summary)

**Püskül / Ritmik Kodlar**, 7–14 yaş grubu çocuklara sözdizimi bariyeri olmadan şekil, renk ve pentatonik müzik üzerinden bilişimsel düşünme kazandırmayı amaçlayan, yüksek potansiyelli bir **erken MVP / etkileşimli prototip** aşamasındadır. Uygulama şu an 0 harici NuGet bağımlılığı ile temiz derlenmekte (`dotnet build -c Release`: 0 uyarı, 0 hata), 2 bölümde 22 etkileşimli Canvas2D + Web Audio görevini ve bir Serbest Atölye (`/Atolye`) ortamını sunmakta, 477 dahili doğrulama kontrolünden geçmektedir.

Ancak 6 farklı disiplinin bağımsız denetimleri, ürünün **canlı okul/ev üretimine (Production)** geçmeden önce kapatılması gereken ortak ve kritik darboğazlarda birleşmektedir:

1. **Çalışmayan Serbest Atölye Kontrolleri & Keşfedilemezlik (`P0`):** `Views/Workshop/Index.cshtml:240` motoru `window.workshop` olarak başlatırken, `wwwroot/js/workshop.js:295-325` tüm dinamik blok butonlarında tanımsız `window.atolye.*` çağrısı yapmaktadır (her tıklamada `TypeError`). Ayrıca `/Atolye` bağlantısı üst menüde (`_Layout.cshtml`) ve ana sayfada yoktur.
2. **Öğrenci İlerlemesi Veri Kaybı & Kilit Bypass'ı (`P0`):** `wwwroot/js/progress-manager.js:14,45,136` ilerlemeyi `localStorage` yerine `sessionStorage`'da tuttuğu için sekme kapanınca tüm ilerleme silinmektedir; `isTaskUnlocked()` (`L68-70`) üretim kodunda sabit `return true` bırakılmıştır ve `adventure-path.js:234-241` korumasız `sessionStorage` çağrısı yapmaktadır.
3. **Çocuk Gizliliği (KVKK / COPPA / GDPR-K) & Güvenlik Sertleştirme Eksikleri (`P0/P1`):** `Views/Shared/_Layout.cshtml:9-11` ve `wwwroot/css/site.css:2` her sayfa yüklemesinde çocukların IP/User-Agent bilgisini rızasız olarak Google Fonts CDN'e iletmektedir. `Views/Home/Privacy.cshtml` ve `Views/Shared/Error.cshtml` hâlâ varsayılan İngilizce ASP.NET şablonudur (`GEMINI.md` Madde 4 ihlali). `Content-Security-Policy` (CSP) başlığı yoktur ve 89 satır içi `onclick=` işleyicisi sıkı CSP uygulanmasını engellemektedir; `appsettings.json:8` `"AllowedHosts": "*"` bırakılmıştır.
4. **Yanıltıcı Test Kapsamı & CI/CD Eksikliği (`P0/P1`):** 477 yeşil testin **%45,3'ü (216 test)** yalnızca `File.Exists` ve `string.Contains` kontrolüdür; JavaScript çalışma zamanı ve ASP.NET HTTP pipeline kapsamı **%0**'dır. `Tests/UnitTests.cs` doğrudan üretim `project-a.dll` içine gömülüdür (`Program.cs:1-5`) ve `.github/workflows/` altında hiçbir CI/CD boru hattı yoktur.
5. **Ölü Kod, Statik Varlık Şişkinliği ve Erişilebilirlik Boşlukları (`P1`):** Kullanılmayan `pixi.min.js` (**445,4 KB**) her sayfada yüklenmekte ve `pixi-engine.js:12,23` çalışma zamanı hataları barındırmaktadır; `wwwroot/` ~12,4 MB ağırlığındadır (`6,2 MB` `.map`, `~1,07 MB` ölü jQuery, `2,0 MB` optimize edilmemiş SVG); `Program.cs:34` (`UseStaticFiles()`) ile `L39` (`MapStaticAssets()`) çakışmaktadır; `site.css:641` fazladan kapanış parantezi (`}`) içerir; tüm CSS'te **0 `:focus-visible`** ve **0 `prefers-reduced-motion`** kuralı vardır; `_Layout.cshtml:5` yakınlaştırmayı (`user-scalable=no`) engellemektedir.
6. **Mimari ve Müfredat Ölçeklenebilirliği (`P1/P2`):** `Models/TaskModel.cs` (446 satır) entity + statik repository + seed verisini tek dosyada toplar (SRP/DIP ihlali); bölüm/görev sayısı hardcoded'dır (OCP ihlali); Görev 16 ve Görev 22 birebir aynıdır (`target: 7`); Bölüm 3–6 (%67 müfredat), 7–9 / 10–14 yaş kademesi, PostgreSQL + Dapper, Öğretmen Paneli, Docker, Health Checks ve yapılandırılmış gözlemlenebilirlik henüz kurulmamıştır.

---

## 🗂️ 2. Rapor İndeksi (6 Klasör · 12 Doğrulanmış Rapor)

| Disiplin | Klasör | Rapor | Odak ve Öne Çıkan Bulgular |
| :--- | :--- | :--- | :--- |
| **🏛️ Backend** | [backend/](./backend/) | [mimari-ve-katmanlar.md](./backend/mimari-ve-katmanlar.md) | ASP.NET Core MVC mimarisi, `Program.cs` pipeline (`UseStaticFiles`/`MapStaticAssets` çakışması, `--test` ayrımı), routing, Controller/ViewModel ve `Models/TaskModel.cs` SOLID/DIP/OCP analizi. |
| **🏛️ Backend** | [backend/](./backend/) | [veri-ve-olceklenebilirlik.md](./backend/veri-ve-olceklenebilirlik.md) | `sessionStorage` veri kaybı riski, PostgreSQL + Dapper (Npgsql 10.x) hazırlık durumu, KVKK uyumlu anonim cihaz/sınıf kodu şema tasarımı ve API geçiş mimarisi. |
| **🎨 Frontend** | [frontend/](./frontend/) | [arayuz-ve-ux-analizi.md](./frontend/arayuz-ve-ux-analizi.md) | Razor View envanteri, `Views/Task/Index.cshtml:60-268` ulaşılamaz dallar, `site.css` (1.637 satır, L641 `}` hatası), mobil duyarlılık, WCAG 2.1 erişilebilirlik ve çocuk UX açıkları. |
| **🎨 Frontend** | [frontend/](./frontend/) | [oyun-motoru-ve-gorevler.md](./frontend/oyun-motoru-ve-gorevler.md) | `workshop.js` `window.atolye` P0 hatası, 445,4 KB ölü PixiJS + `pixi-engine.js` bug'ları, Canvas2D/Web Audio/22 görev modülü yaşam döngüsü ve performans teknik borcu. |
| **⚙️ DevOps** | [devops/](./devops/) | [build-ve-ci-cd.md](./devops/build-ve-ci-cd.md) | .NET 10 build/restore, `global.json` ve `nuget.config` (`./.nuget/packages`) riskleri, eksik GitHub Actions CI/CD, 12,4 MB `wwwroot/` ve 30 `<script>` yükü optimizasyonu. |
| **⚙️ DevOps** | [devops/](./devops/) | [dagitim-ve-gozlemlenebilirlik.md](./devops/dagitim-ve-gozlemlenebilirlik.md) | Çok aşamalı non-root `Dockerfile`, `UseForwardedHeaders`, `/health/live` & `/health/ready`, yapılandırılmış loglama, OpenTelemetry, gizli veri ve PostgreSQL 3-2-1/PITR DR planı. |
| **🛡️ Güvenlik** | [guvenlik/](./guvenlik/) | [uygulama-guvenligi.md](./guvenlik/uygulama-guvenligi.md) | 1 Yüksek / 5 Orta / 6 Düşük bulgu: eksik CSP ve 89 inline `onclick=`, `workshop.js` `innerHTML` DOM-XSS yüzeyi, `AllowedHosts: "*"`, HSTS, eski güvenlik raporuyla delta analizi. |
| **🛡️ Güvenlik** | [guvenlik/](./guvenlik/) | [veri-ve-cocuk-gizliligi.md](./guvenlik/veri-ve-cocuk-gizliligi.md) | KVKK / COPPA / GDPR-K çocuk gizliliği uyumu, Google Fonts CDN IP aktarımı, eksik Türkçe Aydınlatma Metni, korumasız `sessionStorage`, Faz-2 AuthN/RBAC/IDOR ve STRIDE tehdit modeli. |
| **🧪 Test & Kalite** | [test-ve-kalite/](./test-ve-kalite/) | [mevcut-test-analizi.md](./test-ve-kalite/mevcut-test-analizi.md) | 477 testin nicel analizi (%45,3 statik dosya/metin), %0 JS/HTTP kapsamı, 5 doğrulanmış yanlış pozitif (false positive), `GEMINI.md` mega-dosya ve kör nokta dökümü. |
| **🧪 Test & Kalite** | [test-ve-kalite/](./test-ve-kalite/) | [test-stratejisi-ve-otomasyon.md](./test-ve-kalite/test-stratejisi-ve-otomasyon.md) | 4 katmanlı test piramidi: `xUnit` + `WebApplicationFactory`, `Vitest` (JS çekirdek & 22 görev), `Playwright` (Desktop/Mobil E2E + görsel regresyon + `axe-core`) ve CI kapıları. |
| **🎓 Ürün & Pedagoji** | [urun-ve-pedagoji/](./urun-ve-pedagoji/) | [mufredat-ve-pedagoji-raporu.md](./urun-ve-pedagoji/mufredat-ve-pedagoji-raporu.md) | Bölüm 1–2 (22 görev) vs Bölüm 3–6 (%0 entegre) analizi, Görev 16=22 tekrarı, 7–9 / 10–14 yaş kademesi eksikliği, Bölüm 2 ses/müfredat sapması ve Atölye pedagojik incelemesi. |
| **🎓 Ürün & Pedagoji** | [urun-ve-pedagoji/](./urun-ve-pedagoji/) | [urun-yol-haritasi.md](./urun-ve-pedagoji/urun-yol-haritasi.md) | MVP → Production olgunluk matrisi (3.5/10), 30/60/90 günlük önceliklendirilmiş ürün yol haritası, KPI çerçevesi ve stratejik risk azaltım planı. |

---

## 📈 3. Genel Ürün Olgunluk Skor Kartı

Aşağıdaki skor kartı, 6 bağımsız denetim raporunun kanıtlarını ortak bir 10'luk ölçekte birleştirir:

| Denetim Boyutu | Skor (10) | Olgunluk Düzeyi | Güçlü Yönler | Temel Engeller |
| :--- | :---: | :--- | :--- | :--- |
| **Backend & Veri Mimarisi** | **4.5 / 10** | Erken MVP | Temiz .NET 10 MVC, Nullable aktif, sıfır harici bağımlılık, durumsuz yapı. | `TaskModel.cs` SRP/DIP ihlali, hardcoded bölümler, `sessionStorage` kaybı, DB/API yok. |
| **Frontend, UX & Oyun Motoru** | **5.5 / 10** | Çalışan Prototip | Güçlü çocuk estetiği, modüler 22 görev JS, prosedürel Canvas2D & pentatonik ses. | Bozuk Atölye (`window.atolye`), 445 KB ölü PixiJS, `site.css` L641 hatası, WCAG a11y eksikleri. |
| **DevOps, CI/CD & Dağıtım** | **2.5 / 10** | Başlangıç | 0 uyarılı Release build, hızlı yerel derleme, temel güvenlik başlıkları. | CI/CD yok, Docker/HealthCheck/Logging/OTel yok, 12,4 MB optimize edilmemiş `wwwroot/`. |
| **Güvenlik & Çocuk Gizliliği** | **5.0 / 10** | MVP (Uyum Eksik) | Sıfır PII toplama, `@Html.Raw`/`eval` yok, temel güvenlik başlıkları ve döngü limiti. | Google Fonts rızasız IP aktarımı, CSP yok, 89 inline `onclick=`, İngilizce `Privacy`/`Error`. |
| **Test & Yazılım Kalitesi** | **3.5 / 10** | Kırılgan | 477 hızlı duman kontrolü, veri zinciri bütünlüğü, Bölüm 2 ses kuralı koruması. | %45,3 statik metin testi, %0 JS & HTTP kapsamı, üretim binary'sine gömülü testler. |
| **Ürün & Pedagojik Olgunluk** | **5.0 / 10** | Erken MVP | Çok güçlü vizyon ve 1. Bölüm akışı (8.5/10); hazır Bölüm 3–6 prototipleri. | Görev 16=22 tekrarı, yaş kademesi yok, Bölüm 3–6 %0 entegre, öğretmen paneli/PWA yok. |
| **Genel Üretim Hazırlığı** | **4.3 / 10** | **Erken MVP (Demo Hazır / Üretim Öncesi)** | Çekirdek ürün fikri ve 1. Bölüm deneyimi etkileyici; sağlam teknik temel atılabilir. | **Canlıya çıkış öncesi P0 stabilizasyon, gizlilik uyumu, test izolasyonu ve CI şart.** |

---

## 🚨 4. Birleştirilmiş Öncelikli Aksiyon Planı

```mermaid
flowchart LR
    P0["P0: Acil Onarım (0–7 Gün)\nAtölye Fix, Görev 22, localStorage,\nGoogle Fonts Self-Host, TR Privacy/Error"] --> P1["P1: Stabilizasyon & Kalite (8–30 Gün)\nPixiJS/Varlık Temizliği, CSS/A11y Fix,\nxUnit+Vitest+CI, CSP, Docker/Health"]
    P1 --> P2["P2: Mimari & Büyüme (31–60 Gün)\nSRP/DI Refactor, PostgreSQL+Dapper,\nÖğretmen Paneli v1, Yaş Modu, Bölüm 3–4"]
    P2 --> P3["P3: Tam Ürün & Ölçek (61–90 Gün)\nBölüm 5–6, Gelişmiş Atölye, Playwright E2E,\nTR/EN i18n, OTel & Adaptif Analitik"]
```

### 🔴 P0 — Acil Onarımlar (0–7 Gün: Kritik Hatalar & Yasal/UX Blokajlar)
1. **Serbest Atölye Onarımı & Navigasyon:** `wwwroot/js/workshop.js:295-325` içindeki `window.atolye` çağrılarını `window.workshop` ile hizala (ve `innerHTML` yerine DOM API / `addEventListener` kullan); `Views/Shared/_Layout.cshtml` üst menüsüne `/Atolye` bağlantısını ekle.
2. **İlerleme Kalıcılığı & Korumalı Depolama:** `wwwroot/js/progress-manager.js` içinde `sessionStorage` → `localStorage` geçişini yap, `isTaskUnlocked()` üretim kilit modunu yapılandırılabilir hâle getir; `wwwroot/js/adventure-path.js:234-241` çağrılarını `ProgressManager` `try/catch` yöntemlerine bağla.
3. **Çocuk Gizliliği & Türkçe Arayüz Uyumu (`GEMINI.md` Madde 4):** `Baloo 2` ve `Nunito` fontlarını `wwwroot/fonts/` altında self-host ederek Google Fonts CDN çağrılarını (`_Layout.cshtml:9-11`, `site.css:2`) kaldır; `Views/Home/Privacy.cshtml` (KVKK + çocuk dostu Türkçe özet) ve `Views/Shared/Error.cshtml` (sade Türkçe hata sayfası) dosyalarını yeniden yaz, altbilgiye Gizlilik bağlantısı ekle.
4. **Görev 22 Final Sınavı & Temel Navigasyon:** `wwwroot/js/tasks-chapter2/task22.js` hedefini `7` (Görev 16 kopyası) yerine 5-bit ustalık sınavına dönüştür; `Views/Task/Index.cshtml:11` Çıkış butonunu `/Bolum`'e yönlendir.

### 🟠 P1 — Stabilizasyon, Performans, Güvenlik ve Kalite Kapıları (8–30 Gün)
5. **Ölü Kod & Varlık Temizliği:** Kullanılmayan `pixi.min.js` (445,4 KB) + `pixi-engine.js` yüklemesini `_Layout.cshtml`'den kaldır; diskteki ölü `jquery*` (1,07 MB) ve `.map` (6,2 MB) dosyalarını temizle; SVG'leri optimize et; `Program.cs:34` `UseStaticFiles()` çakışmasını kaldırıp `MapStaticAssets()` ile tekilleştir.
6. **CSS, Razor ve Erişilebilirlik Düzeltmeleri:** `wwwroot/css/site.css:641` fazladan `}` sözdizimi hatasını düzelt ve dosyayı modülerleştir; `_Layout.cshtml:5` `user-scalable=no` kısıtını kaldır; `:focus-visible` ve `prefers-reduced-motion` kuralları ekle; `Views/Task/Index.cshtml:60-268` ulaşılamaz Razor dallarını temizle ve Püskül İpucu/TTS balonunu ekle.
7. **Test İzolasyonu & CI/CD Kurulumu:** `Tests/UnitTests.cs` ve `Program.cs:1-5` `--test` bloğunu ayrı `tests/project-a.UnitTests` + `project-a.IntegrationTests` (xUnit + `WebApplicationFactory`) projelerine taşı; çekirdek JS + 22 görev için `Vitest` paketini ekle; `global.json` ve `.github/workflows/ci.yml` oluştur.
8. **HTTP Sertleştirme & Dağıtım Temeli:** 89 satır içi `onclick=` işleyicisini dış JS / `addEventListener`'a taşıyarak `Content-Security-Policy` (CSP) etkinleştir; `appsettings.Production.json` (`AllowedHosts`), `UseForwardedHeaders`, `AddHsts` (365 gün), `AddServerHeader = false`, `/health/live`, çok aşamalı non-root `Dockerfile` ve yapılandırılmış JSON loglama ekle; PWA (`manifest.json` + Service Worker) ile çevrimdışı sınıf desteğini devreye al.

### 🟡 P2 — Mimari Ölçekleme, Veritabanı ve Müfredat Genişlemesi (31–60 Gün)
9. **Backend SOLID Refactor:** `Models/TaskModel.cs` dosyasını `Entities/`, `ITaskRepository` / `IChapterRepository`, `ViewModels/` ve veri odaklı JSON/DB kataloğuna böl; `ChapterController` ve `Task/Index.cshtml`'deki hardcoded bölüm/görev sayılarını kaldır.
10. **PostgreSQL + Dapper & Öğretmen Paneli v1:** `Npgsql 10.x` + `Dapper` + `DbUp`/`FluentMigrator` + `/health/ready` ve 3-2-1/PITR yedekleme altyapısını kur; PII toplamayan **6 haneli Sınıf Kodu + Takma Ad** öğrenci oturumu ve RBAC/IDOR korumalı Öğretmen Paneli'ni aç.
11. **Çift Kademeli Yaş Modu & Bölüm 3–4 Entegrasyonu:** `arayuz-prototipleri/` referans alınarak 7–9 / 10–14 yaş kademe anahtarını ekle; 3. Bölüm (*Geometrik Dans & Döngüler*, 10 görev) ve 4. Bölüm (*Renklerin Şarkısı & Koşullar*, 10 görev) modüllerini Macera Haritası'na entegre et.

### 🟢 P3 — Tam Müfredat, E2E Otomasyon ve Gözlemlenebilirlik (61–90 Gün)
12. **Bölüm 5–6, Gelişmiş Atölye & TR/EN Lokalizasyon:** 5. Bölüm (*Fonksiyonlar*) ve 6. Bölüm (*Değişkenler*) ile 60+ görevlik tam müfredata ulaş; Atölye'ye ileri bloklar + eser kaydetme ekle; tek tık TR/EN (`i18n`) desteğini kur.
13. **Playwright E2E, OpenTelemetry & Adaptif Analitik:** Desktop/Mobil Playwright E2E + `@axe-core/playwright` gece koşularını, OpenTelemetry izleme/metriklerini ve öğretmenler için sınıf kazanım analitiğini devreye al.

---

## ✅ 5. Doğrulama ve Raporlar Arası Tutarlılık Notları

Bu indeks oluşturulmadan önce 12 raporun tamamı dosya varlığı, Türkçe Markdown yapısı, kod tabanı dosya/satır referansları ve sayısal tutarlılık açısından doğrulanmıştır:

- **Satır Sayımı Konvansiyonu Notu:** Test/Kalite raporları (`mevcut-test-analizi.md`) boş satırları hariç tutan **kod satırı (SLOC / non-empty)** ölçümünü (`site.css`: ~1.455–1.457, `adventure-path.css`: 877, `tasks-section2.js`: 652, `workshop.js`: 577, `adventure-path.js`: 225) kullanırken; Frontend raporları (`arayuz-ve-ux-analizi.md`, `oyun-motoru-ve-gorevler.md`) dosya editöründeki **toplam satır** sayısını (`site.css`: 1.637, `adventure-path.css`: 991, `tasks-section2.js`: 758, `workshop.js`: 656, `adventure-path.js`: 260) kullanmıştır. İki ölçüm de repo gerçekleriyle uyumludur.
- **Küçük Referans Notu:** `devops/dagitim-ve-gozlemlenebilirlik.md` (satır 99) içerisinde geçen `Models/TaskRepository.cs` ifadesi, `Models/TaskModel.cs` dosyası içinde tanımlı `TaskRepository` sınıfına işaret etmektedir.
- **Kök `README.md` Hatırlatması:** Depo kökündeki `README.md` şu an boş (0 bayt) durumdadır; bu klasördeki `proje-raporlari/README.md` yalnızca denetim raporlarının ana indeksidir.
