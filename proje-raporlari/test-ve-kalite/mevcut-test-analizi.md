# Mevcut Test Altyapısı ve Yazılım Kalitesi Denetim Raporu

**Proje:** Püskül / Ritmik Kodlar (`project-a` — ASP.NET Core .NET 10 MVC)  
**Denetim Kapsamı:** `Tests/UnitTests.cs`, `Program.cs`, `project-a.csproj`, `GEMINI.md`, MVC Controller/Model katmanı, Razor View'lar ve istemci tarafı JavaScript/CSS modülleri  
**Canlı Doğrulama Komutu:** `dotnet run --no-build -- --test`  
**Canlı Test Sonucu:** `TOTAL TESTS: 477 | PASSED: 477 | FAILED: 0` (Çıkış kodu: `0`)

---

## 1. Yönetici Özeti

Mevcut proje, `Tests/UnitTests.cs` dosyası içinde yer alan özel bir konsol çalıştırıcısı (`TestRunner.RunAllTests()`) aracılığıyla **477 adet doğrulama (assertion)** çalıştırmakta ve tamamı yeşil (`PASSED`) dönmektedir. Ancak bu yüksek sayı, **gerçek davranışsal kapsama (behavioral coverage)** açısından yanıltıcı bir güven hissi üretmektedir:

- **477 testin %45,3'ü (216 test)** hiçbir kodu çalıştırmayan, yalnızca diskteki dosya varlığı (`File.Exists`: 36 test) veya kaynak kod içinde metin araması (`File.ReadAllText` + `string.Contains` / `IndexOf`: 180 test) yapan statik sözleşme kontrolleridir.
- **JavaScript çalışma zamanı test kapsamı %0'dır.** Projedeki 51 kaynak dosyanın (11.147 satır) yaklaşık **%54'ünü** oluşturan istemci tarafı oyun motoru, 22 adet interaktif görev modülü, Web Audio sentezleyici, Canvas çizim çekirdeği ve Serbest Atölye AST yorumlayıcısı hiçbir şekilde yürütülmemektedir.
- **ASP.NET Core HTTP pipeline, middleware, attribute routing ve Razor render kapsamı %0'dır.** `Program.cs` içindeki güvenlik başlıkları (Security Headers) middleware'i ve `/Gorev/{id}`, `/Bolum/{id}`, `/Atolye` rotaları test edilmemektedir.
- **Doğrulanmış Yanlış Pozitifler (False Positives):** Tüm 477 test yeşil geçerken, üretim kodunda doğrudan çalışan mantık hataları (ör. `wwwroot/js/pixi-engine.js:23` operatör önceliği hatası, `Views/Task/Index.cshtml:60-122` ulaşılamaz ölü Razor dalları, `wwwroot/js/progress-manager.js:68` sabit `return true` kilit mekanizması) yakalanamamaktadır.

---

## 2. Mevcut Test Paketinin Nicel Dağılımı (`Tests/UnitTests.cs`)

`Tests/UnitTests.cs` (431 satır, 26.992 bayt) dosyasındaki tüm 477 doğrulamanın kategori ve doğrulama yöntemine göre kesin dökümü aşağıdaki gibidir:

| Test Bölümü (`UnitTests.cs`) | Satır Aralığı | Doğrulama Türü | Test Sayısı | Toplama Oranı |
| :--- | :---: | :--- | :---: | :---: |
| **Test 1:** `TaskRepository` toplam ve bölüm sayıları | L37–L45 | C# Çalışma Zamanı (Veri Bütünlüğü) | 3 | %0,6 |
| **Test 2:** 22 görevin zorunlu alan kontrolü (22 × 7) | L47–L61 | C# Çalışma Zamanı (Veri Bütünlüğü) | 154 | %32,3 |
| **Test 3:** Geçersiz görev ID uç durumları (`0, -1, 23, 999`) | L63–L67 | C# Çalışma Zamanı (Veri Bütünlüğü) | 4 | %0,8 |
| **Test 4:** `PreviousId` / `NextId` zincir bütünlüğü | L69–L94 | C# Çalışma Zamanı (Veri Bütünlüğü) | 44 | %9,2 |
| **Test 5:** `HomeController.Index()` | L96–L102 | C# Controller Birim Testi | 2 | %0,4 |
| **Test 6:** `TaskController.Index(1..22)` (22 × 2) | L104–L112 | C# Controller Birim Testi | 44 | %9,2 |
| **Test 7:** `TaskController` aralık dışı yönlendirmeler | L114–L123 | C# Controller Birim Testi | 4 | %0,8 |
| **Test 8:** `WorkshopController.Index()` | L125–L128 | C# Controller Birim Testi | 1 | %0,2 |
| **Test 8b:** `ChapterController.Index(1, 2, 3)` | L130–L143 | C# Controller Birim Testi | 5 | %1,0 |
| **Test 9:** Statik varlık varlığı (9) + `progress-manager.js` (4) | L145–L174 | `File.Exists` (9) + `Contains` (4) | 13 | %2,7 |
| **Test 10:** Çekirdek JS dosyaları statik metin kontrolü | L176–L244 | Statik `string.Contains` | 44 | %9,2 |
| **Test 10b:** Bölüm 2 görev modülleri (`task11.js`–`task22.js`) | L246–L294 | `File.Exists` (12) + `Contains`/`!Contains` (68) | 80 | %16,8 |
| **Test 10c:** Bölüm 1 görev modülleri (`task1.js`–`task10.js`) | L296–L351 | `File.Exists` (10) + `Contains`/`!Contains` (42) | 52 | %10,9 |
| **Test 11:** `pixi-engine.js` statik sözleşme kontrolü | L353–L362 | Statik `string.Contains` | 5 | %1,0 |
| **Test 12:** Razor View varlığı (5) + Mobil/DOM metin kontrolü (17) | L364–L419 | `File.Exists` (5) + `Contains`/`IndexOf` (17) | 22 | %4,6 |
| **TOPLAM** | **L1–L431** | **261 C# Runtime / 36 Dosya / 180 Metin** | **477** | **%100,0** |

### Özet Sınıflandırma

| Kategori | Adet | Oran | Gerçek Çalışma Zamanı Davranışı Doğruluyor mu? |
| :--- | :---: | :---: | :--- |
| C# Bellek İçi Veri Bütünlüğü (`TaskRepository`) | 205 | %43,0 | Kısmen (statik liste alan kontrolü) |
| C# MVC Controller Doğrudan Metot Çağrısı | 56 | %11,7 | Evet (yalnızca action dönüş tipi ve model) |
| Disk Üzerinde Dosya Varlığı (`File.Exists`) | 36 | %7,5 | Hayır |
| Statik Metin / Alt Dize Araması (`Contains` / `IndexOf`) | 180 | %37,7 | Hayır (yüksek yanlış pozitif riski) |
| JavaScript / DOM / Canvas / Audio / E2E Davranış Testi | **0** | **%0,0** | **Yok** |

---

## 3. Güçlü Yönler

Mevcut test kurulumunun mevcut geliştirme aşaması için sağladığı somut faydalar şunlardır:

1. **Hızlı Regresyon Duman Testi (Smoke Check):** `dotnet run --no-build -- --test` komutu harici bağımlılık olmadan birkaç saniyede 477 kontrolü tamamlar ve başarısızlıkta `Environment.Exit(1)` ile sıfır dışı çıkış kodu üretir (`Tests/UnitTests.cs:425-428`).
2. **Müfredat ve Görev Zinciri Bütünlüğü:** `Models/TaskModel.cs` içindeki 22 görevin zorunlu pedagojik metinleri (`Title`, `Concept`, `Instruction`, `SoundInfo`, `PedagogicOutcome`, `Hint`) ve `PreviousId`/`NextId` bağlantıları eksiksiz doğrulanır (`Tests/UnitTests.cs:48-94`).
3. **Pedagojik Kural Koruması (Bölüm 2):** `Tests/UnitTests.cs:259` satırı, 2. Bölüm görev dosyalarının (`task11.js`–`task22.js`) yanlışlıkla müzikal nota (`playNote(` / `playChord(`) çağırmamasını ve `completeTimer` debounce kalıbını korumasını denetler.
4. **Modüler Görev Kayıt Sözleşmesi:** 22 görev dosyasının `TaskChapter1Modules[i]` / `TaskChapter2Modules[i]` kayıtlarını ve `initState`/`render` kancalarını barındırdığı hızlıca teyit edilir.

---

## 4. Kritik Kör Noktalar ve Yanlış Pozitif (False Positive) Riskleri

Aşağıdaki bulgular, kaynak kodda bizzat tespit edilen ancak 477 yeşil testin **tamamen gözden kaçırdığı** gerçek hatalar ve kalite açıklarıdır:

### 4.1. Doğrulanmış Yanlış Pozitifler (Testler `[PASS]`, Kod Hatalı veya Ölü)

| # | Dosya ve Satır | Testin İddiası (`UnitTests.cs`) | Gerçek Durum (Kaynak Kod Kanıtı) | Risk |
| :---: | :--- | :--- | :--- | :---: |
| **1** | `wwwroot/js/pixi-engine.js:12, 23` | `L358–L359`: `isSupported()` ve `createApplication(` `[PASS]` | **Satır 23:** `if (!typeof PIXI === 'undefined')` ifadesinde `!` operatörü `typeof` sonucuna uygulanır (`false === 'undefined'` → **her zaman `false`**). `PIXI` tanımsızsa koruma çalışmaz ve satır 43'te `ReferenceError` fırlar. **Satır 12:** `!PIXI.utils.isWebGLSupported` fonksiyonu çağırmaz (`()` eksik), yalnızca referansın varlığını kontrol eder. | **Kritik** |
| **2** | `Views/Task/Index.cshtml:60-122` | `L386`: `"Task view contains accessible bit buttons"` `[PASS]` | **Satır 60:** `@if (Model.Id > 11)` bloğunun içinde `Model.Id == 5, 6, 7, 8, 9, 11` dalları yer alır; bu 55+ satırlık Razor kodu **hiçbir zaman çalışamaz (unreachable dead code)**. Ayrıca satır 63'teki `task-controls-bar` hem `d-none` hem `aria-hidden="true"` taşır; yani butonlar ne görsel ne de ekran okuyucu açısından erişilebilirdir. | **Yüksek** |
| **3** | `wwwroot/js/progress-manager.js:68-70` | `L172`: `"implements isTaskUnlocked"` `[PASS]` | `static isTaskUnlocked(taskId) { return true; }` şeklinde sabit koda bağlanmıştır. Görev kilitleme ve ilerleme mantığı üretimde fiilen devre dışıdır; test yalnızca metot adını okuduğu için geçer. | **Yüksek** |
| **4** | `wwwroot/js/tasks-section2.js:695-750` | `L232–L243`: `playMelodicScale`, `completePattern`, `triggerDominoChain`, `startMasterSymphony`, `resetBaskets` `[PASS]` | Bu 14 metot eski/müzikal dönemden kalma **geriye dönük takma adlardır (legacy aliases)** ve tamamı sessizce `checkAnswer()`, `toggleBulb(0)` veya `resetBulbs()` çağırır. Testlerin bu eski isimleri zorunlu tutması, ölü kodun temizlenmesini (`GEMINI.md` YAGNI) engellemektedir. | **Orta** |
| **5** | `Views/Shared/_Layout.cshtml:78, 82` | `L163–L164`, `L357–L361`: `pixi.min.js` ve `pixi-engine.js` `[PASS]` | `PixiEngine` proje genelinde **hiçbir yerde çağrılmamaktadır** (`Select-String` doğrulaması: yalnızca `_Layout.cshtml`'de `<script>` yüklemesi var). Her sayfada gereksiz bant genişliği ve parse maliyeti oluşturur. | **Orta** |

### 4.2. Test Edilmeyen Kritik Katmanlar (Kör Noktalar)

1. **JavaScript Oyun Motoru ve 22 Görev Durum Makinesi (%0 Kapsam):**
   - `wwwroot/js/tasks.js` (234 satır), `tasks-section2.js` (652 satır), `tasks-chapter1/task1..10.js` (2.235 satır), `tasks-chapter2/task11..22.js` (1.988 satır) hiç çalıştırılmamaktadır.
   - `task11`–`task22` içindeki ikili (binary) toplam hesaplamaları, bit kaydırma (`shiftBits` sınır taşmaları), çift/tek LSB kuralı (`task19`), 5-bit final sınavı (`task22`) ve `completeTimer` yarış durumu (race condition) iptalleri gerçekte hiç test edilmemiştir.
2. **Serbest Atölye AST Yorumlayıcısı (`wwwroot/js/workshop.js`, 577 satır — %0 Kapsam):**
   - Blok ekleme, iç içe döngü yürütme, blok sıralama (`moveBlockUp`/`Down`/`Out`), durdurma (`shouldStop`) ve sonsuz/yüksek iterasyonlu döngü güvenliği hiç test edilmemektedir.
3. **Macera Haritası (`wwwroot/js/adventure-path.js`, 225 satır — Tamamen Unutulmuş):**
   - `Tests/UnitTests.cs` dosyasında `adventure-path.js` için **tek bir dosya varlığı veya metin kontrolü bile yoktur**. SVG yol çizimi, `resize` debounce, kilitli düğüm geri bildirimi ve bölüm kapısı açılışı tamamen kapsam dışındadır.
4. **Canvas Koordinat ve Dokunmatik (Pointer) Fiziği (`wwwroot/js/canvas-engine.js`, 355 satır):**
   - `getPointerPos()` metodu yalnızca `Math.max(0, Math.min(logicalWidth` metnini içerdiği için geçmektedir (`UnitTests.cs:409-412`). Farklı DPR (2x/3x), CSS ölçekleme, dokunmatik `touches`/`changedTouches` ve `rect.width === 0` durumları davranışsal olarak doğrulanmamıştır.
5. **Web Audio API (`wwwroot/js/audio-engine.js`, 344 satır):**
   - `getFrequency()` dönüşümleri, `setMuted()` durum geçişleri, `playSuccess()` 1500 ms debounce koruması ve tarayıcı autoplay kısıtı (`AudioContext.state === 'suspended'`) davranışsal olarak test edilmemiştir.
6. **ASP.NET Core Pipeline, Routing ve Güvenlik (`Program.cs`, `Controllers/`):**
   - `Program.cs:25-32` güvenlik başlıkları (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`),
   - `ChapterController.Index(null)` (`/Bolum` parametresiz çağrısı),
   - `HomeController.Error()` ve `HomeController.Privacy()`,
   - Türkçe/İngilizce çift rota eşleşmeleri (`/Gorev/5` vs `/Task/5`, `/Atolye` vs `/Workshop`),
   - Razor görünümlerinin hatasız HTML render etmesi hiç test edilmemektedir.

---

## 5. Test Mimarisi ve Kod Kalitesi Metrikleri (`GEMINI.md` Uyum Denetimi)

### 5.1. Test Mimarisi Anti-Desenleri (`Tests/UnitTests.cs` & `Program.cs`)

1. **Üretim Derlemesine Gömülü Test Kodu:** `project-a.csproj` içinde ayrı bir test projesi (`project-a.Tests.csproj`) yoktur. `Tests/UnitTests.cs` doğrudan web uygulamasının üretim binary'sine derlenir ve `Program.cs:1-5` içinde `if (args.Contains("--test"))` dalıyla tetiklenir. Bu yapı `dotnet test`, IDE Test Explorer, paralel çalıştırma, filtreleme, TRX/JUnit XML raporlama ve Coverlet kod kapsama araçlarıyla uyumsuzdur.
2. **İzolasyon Eksikliği (Fail-Fast Riski):** `RunAllTests()` içinde tek bir `Assert` yerel fonksiyonu vardır ve `try/catch` blokları yoktur. Herhangi bir C# testinde beklenmedik bir istisna (ör. `NullReferenceException`) fırlatıldığında kalan tüm testler çalışmadan süreç çöker.
3. **Kırılgan Biçimlendirme Bağımlılığı:** `Tests/UnitTests.cs:403` satırı `site.css` içinde tam olarak `\n` / `\r\n` ve 2 boşluklu girinti aramaktadır (`.task-page-body main {\n  height: 100vh;\n  height: 100dvh;}`). Bir CSS formatter (Prettier vb.) çalıştırıldığında hiçbir davranış bozulmadığı halde test kırılır.
4. **Çalışma Dizinine Bağımlılık:** `Directory.GetCurrentDirectory()` kullanımı (`Tests/UnitTests.cs:146`), testlerin proje kökü dışından çalıştırılması durumunda 216 statik testin tamamının kırılmasına veya atlanmasına yol açar. (Ayrıca `if (File.Exists(...))` blokları nedeniyle dosya yoksa içindeki `Assert` satırları sessizce atlanır ve toplam test sayısı düşer.)
5. **Monolitik Test Metodu ve Küçük Kusurlar:** 431 satırlık tek bir `RunAllTests()` metodu `GEMINI.md` SRP ve kısa fonksiyon ilkesini ihlal eder; `Tests/UnitTests.cs:364` ve `L372` satırlarında mükerrer `// Test 12:` yorum etiketi bulunmaktadır.
6. **CI/CD ve JS Tooling Yokluğu:** Repoda `.github/workflows`, `package.json`, ESLint veya herhangi bir otomatik kalite kapısı bulunmamaktadır. (Ortamda `.NET SDK 10.0.401` ve `Node.js v24.18.1` hazırdır.)

### 5.2. Kod Tabanı Boyut ve Bakım Metrikleri (`GEMINI.md` Eşik Kontrolü)

`GEMINI.md` Bölüm 2 standardı **500–1000 satırı aşan mega dosyalardan kaçınılmasını** ve iş mantığı, görünüm ve motor katmanlarının ayrılmasını zorunlu kılar. Projedeki 51 kaynak dosyanın (11.147 satır) en büyük dosyaları aşağıdadır:

| Dosya | Satır Sayısı | Bayt | `GEMINI.md` Durumu ve Gözlem |
| :--- | :---: | :---: | :--- |
| `wwwroot/css/site.css` | **1.457** | 37.526 | **Eşik Aşımı (>1000):** Tek monolitik CSS; bileşen/sayfa bazlı bölünmeli. |
| `wwwroot/css/adventure-path.css` | **877** | 25.739 | **Eşik Aşımı (>500):** Harita stilleri tek dosyada yoğunlaşmış. |
| `wwwroot/js/tasks-section2.js` | **652** | 26.728 | **SRP & Eşik Aşımı (>500):** Canvas çizim primitifleri (`drawBulb`, `drawSwitch`, `drawWire`, `drawDigitalPanel`) + `TaskEngine.prototype` monkey-patch + 14 eski alias aynı dosyada. |
| `wwwroot/js/workshop.js` | **577** | 25.522 | **SRP & Eşik Aşımı (>500):** DOM olayları, blok AST yorumlayıcısı ve Canvas çizimi tek sınıfta birleşik. |
| `Models/TaskModel.cs` | 441 | 27.583 | Sınıra yakın; model tanımı ile 22 görevin sabit veri tohumu (seed) aynı dosyada. |
| `Tests/UnitTests.cs` | 388* | 26.992 | *(Boş satırlarla 431 satır)* Tek monolitik metot, üretim projesine gömülü. |
| `wwwroot/js/canvas-engine.js` | 355 | 13.140 | Kabul edilebilir; ancak `CanvasEngine` ve `ParticleSystem` ayrı dosyalara ayrılabilir. |
| `Views/Task/Index.cshtml` | 350 | 22.616 | 55+ satır ulaşılamaz ölü Razor kodu (`L69–L122`) ve tüm bölüm script'lerinin koşulsuz yüklenmesi (`L331–L358`). |
| `wwwroot/js/audio-engine.js` | 344 | 13.579 | İyi ayrılmış; ancak `window` global bağımlılığı DI/export ile test edilebilir kılınmalı. |

> **Not (Olumlu Mimari Gelişim):** 1. ve 2. Bölüm görevlerinin `wwwroot/js/tasks-chapter1/task1..10.js` (75–326 satır) ve `wwwroot/js/tasks-chapter2/task11..22.js` (111–293 satır) şeklinde modülerleştirilmiş olması `GEMINI.md` SRP ilkesine güçlü bir uyum sağlamıştır.

---

## 6. Önceliklendirilmiş İyileştirme Önerileri

| Öncelik | Aksiyon | Hedef Dosya(lar) | Beklenen Etki |
| :---: | :--- | :--- | :--- |
| **P0 (Acil)** | `pixi-engine.js` içindeki `!typeof PIXI === 'undefined'` ve `!PIXI.utils.isWebGLSupported` hatalarını düzelt (veya kullanılmayan `pixi.min.js`/`pixi-engine.js` yüklemesini `_Layout.cshtml`'den kaldır). | `wwwroot/js/pixi-engine.js`, `Views/Shared/_Layout.cshtml` | Gerçek çalışma zamanı hatasını ve gereksiz sayfa yükünü giderir. |
| **P0 (Acil)** | `Views/Task/Index.cshtml:60-122` içindeki ulaşılamaz `Model.Id == 5..11` ölü Razor dallarını temizle; erişilebilirlik butonları gerçekten gerekiyorsa `aria-hidden="true"` / `d-none` çelişkisini çöz. | `Views/Task/Index.cshtml` | Ölü kodu kaldırır, erişilebilirlik (a11y) sözleşmesini gerçek kılar. |
| **P1 (Yüksek)** | Ayrı bir `tests/project-a.Tests/` (xUnit) projesi oluştur; `Tests/UnitTests.cs`'i üretim projesinden çıkar ve `WebApplicationFactory<Program>` ile HTTP/Routing/Middleware testleri ekle. | `project-a.sln`, `Program.cs`, `Tests/UnitTests.cs` | Standart `dotnet test` + Coverlet kapsama + CI uyumluluğu sağlar. |
| **P1 (Yüksek)** | `Vitest` ile JS birim test paketi kur; `ProgressManager`, `AudioEngine`, `CanvasEngine.getPointerPos`, `WorkshopEngine` AST ve 22 görev modülünün saf mantığını davranışsal olarak test et. | `package.json`, `tests/js/` | JS çalışma zamanı kapsamını %0'dan >%75'e taşır. |
| **P2 (Orta)** | `Playwright` ile uçtan uca (E2E) tarayıcı testleri (Masaüstü + Mobil viewport, Canvas pointer etkileşimleri, kutlama modalı, `adventure-path.js`) ve GitHub Actions CI ekle. | `tests/e2e/`, `.github/workflows/ci.yml` | Gerçek kullanıcı akışlarında regresyonları engeller. |
| **P3 (Düşük)** | `tasks-section2.js` (652 satır) içindeki 14 eski takma adı temizle; çizim primitiflerini `canvas-circuit-primitives.js` olarak ayır; `workshop.js` (577 satır) AST yorumlayıcısını DOM'dan ayır. | `wwwroot/js/tasks-section2.js`, `wwwroot/js/workshop.js` | `GEMINI.md` 500 satır sınırı ve SRP uyumu sağlanır; birim test yazımı kolaylaşır. |
