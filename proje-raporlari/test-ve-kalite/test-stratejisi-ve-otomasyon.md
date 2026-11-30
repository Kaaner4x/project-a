# Test Stratejisi, Çok Katmanlı Piramit ve Otomasyon Yol Haritası

**Proje:** Püskül / Ritmik Kodlar (`project-a` — ASP.NET Core .NET 10 MVC)  
**Ortam Hazırlığı (Doğrulandı):** `.NET SDK 10.0.401`, `Node.js v24.18.1`  
**Hedef:** Statik metin eşleştirmesine dayalı mevcut 477 kontrolü, gerçek çalışma zamanı davranışını doğrulayan, `GEMINI.md` SOLID/SRP standartlarıyla uyumlu, CI/CD'ye entegre çok katmanlı bir kalite güvence mimarisine dönüştürmek.

---

## 1. Hedef Çok Katmanlı Test Piramidi

Mevcut durumda test piramidi tersine dönmüş ve tek bir katmana (`File.Exists` + `string.Contains` + bellek içi liste kontrolü) sıkışmıştır. Önerilen 4 katmanlı yapı:

```
                  /\
                 /  \        Katman 4: Görsel Regresyon & Erişilebilirlik (%5)
                /----\       Playwright Screenshot Diff (Canvas/Mobil) + axe-core
               /      \
              /--------\     Katman 3: Uçtan Uca (E2E) Tarayıcı Testleri (%15)
             /          \    Playwright (Chromium + Mobil Touch: Canvas, Audio, Akış)
            /------------\
           /              \  Katman 2: ASP.NET Core Entegrasyon Testleri (%20)
          /                \ xUnit + WebApplicationFactory<Program> (HTTP, Route, Headers)
         /------------------\
        /                    \ Katman 1: Hızlı Birim Testleri (%60)
       /______________________\ xUnit (C# Modeller/Controller) + Vitest (JS Motor & 22 Görev)
```

### Hedef Kapsam ve Çalışma Süresi Bütçeleri

| Piramit Katmanı | Araç Seti | Hedef Kapsam (Coverage / Senaryo) | Çalışma Süresi Bütçesi | Tetiklenme Zamanı |
| :--- | :--- | :--- | :---: | :--- |
| **1A. C# Birim** | `xUnit` + `FluentAssertions` + `Coverlet` | C# satır kapsamı **≥ %90** | < 3 sn | Her commit / PR |
| **1B. JS Birim** | `Vitest` + `jsdom` + `@vitest/coverage-v8` | Çekirdek motorlar + 22 görev mantığı **≥ %75** | < 5 sn | Her commit / PR |
| **2. C# Entegrasyon** | `xUnit` + `Microsoft.AspNetCore.Mvc.Testing` | Tüm route'lar, güvenlik başlıkları, hata sayfaları **%100** | < 8 sn | Her commit / PR |
| **3. E2E Akışlar** | `Playwright` (Desktop + Mobile Emulation) | Ana sayfa, Harita, 22 görev smoke + 6 kritik derin akış, Atölye | < 45 sn | Her PR / `main` |
| **4. Görsel & A11y** | `Playwright toHaveScreenshot` + `@axe-core/playwright` | 4 ana ekran + örnek Canvas sahneleri + WCAG AA | < 30 sn | PR (etiketli) / Gece |

---

## 2. Katman 1A & 2: .NET 10 / C# Test Mimarisi (`xUnit`)

### 2.1. Proje Ayrımı (Üretim Kodundan İzolasyon)

`Tests/UnitTests.cs` ve `Program.cs:1-5` içindeki `if (args.Contains("--test"))` bloğu üretim uygulamasından çıkarılmalı, çözüm (`project-a.sln`) aşağıdaki yapıya kavuşturulmalıdır:

```text
project-a/
├── project-a.csproj                 (Üretim Web Uygulaması — test kodu içermez)
├── Program.cs                       (Sonuna: public partial class Program { } eklenir)
└── tests/
    ├── project-a.UnitTests/         (xUnit: TaskRepository, Controller birim testleri)
    └── project-a.IntegrationTests/  (xUnit + WebApplicationFactory<Program>)
```

- **Neden xUnit?** .NET ekosisteminde ASP.NET Core ekibinin varsayılan tercihidir; `[Theory]` / `[InlineData]` ile 22 görevin ve tüm geçersiz ID'lerin parametrik test edilmesini son derece temiz kılar; her test sınıfı için yeni örnek oluşturarak durum sızıntısını önler.
- **Paketler:** `xunit`, `xunit.runner.visualstudio`, `Microsoft.NET.Test.Sdk`, `Microsoft.AspNetCore.Mvc.Testing`, `coverlet.collector`.

### 2.2. Öncelikli C# Test Senaryoları

1. **Veri ve Repository Testleri (`TaskRepositoryTests`):**
   - 22 görevin benzersiz `Id`, geçerli `ChapterId` (`1` veya `2`), eksiksiz Türkçe metin alanları ve kesintisiz `PreviousId`/`NextId` zinciri (`[Theory]` ile her görev bağımsız raporlanır).
   - `GetById(0)`, `GetById(-1)`, `GetById(23)`, `GetByChapter(99)` sınır durumları.
2. **HTTP & Routing Entegrasyon Testleri (`RoutingAndSecurityTests` — `WebApplicationFactory<Program>`):**
   - Çift dilli rotalar: `GET /Gorev/1`, `GET /Task/1`, `GET /Gorev/22`, `GET /Bolum`, `GET /Bolum/1`, `GET /Bolum/2`, `GET /Chapter/2`, `GET /Atolye`, `GET /Workshop` → `200 OK` ve beklenen HTML başlığı.
   - Geçersiz rota yönlendirmeleri: `GET /Gorev/0`, `GET /Gorev/99`, `GET /Bolum/3` → `302 Found` (`Location: /Gorev/1` veya `/Bolum/1`).
   - **Güvenlik Başlıkları (`Program.cs:25-32`):** Her yanıtta `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` doğrulaması.
   - Statik JS/CSS varlıklarının `200 OK` ve doğru `Content-Type` ile servis edildiğinin doğrulanması.

---

## 3. Katman 1B: JavaScript Birim ve Durum Makinesi Testleri (`Vitest`)

### 3.1. Neden Vitest?

Ortamda `Node.js v24.18.1` zaten mevcuttur. `Vitest`, sıfıra yakın konfigürasyonla `jsdom` ortamı, yerleşik `vi.useFakeTimers()` (450 ms `completeTimer` ve 1500 ms `playSuccess` debounce testleri için kritik), V8 kod kapsama ve hızlı watch modu sunar.

### 3.2. Test Edilebilirlik İçin Minimal Modül Dışa Aktarımı (Refactor Notu)

Mevcut JS dosyaları klasik `<script>` etiketiyle `window.*` üzerine yazılmaktadır (`wwwroot/js/progress-manager.js:155`, `tasks-chapter1/task1.js:8`). Tarayıcı uyumluluğunu bozmadan her dosyanın sonuna şu evrensel desen eklenerek Vitest'ten doğrudan import edilebilir (UMD/dual-export):

```javascript
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ProgressManager };
}
```

Alternatif olarak Vitest'te `vm` veya `jsdom` global yükleme yardımcısı ile mevcut IIFE dosyaları hiç değiştirilmeden de test edilebilir; ancak `GEMINI.md` SRP/DIP ilkeleri gereği saf mantığın (ör. ikili hesaplama, AST yürütme, hit-testing) Canvas çiziminden ayrılması uzun vadede en sağlıklı yaklaşımdır.

### 3.3. Modül Bazlı JS Test Planı

| Modül | Test Dosyası | Kritik Davranışsal Senaryolar |
| :--- | :--- | :--- |
| `progress-manager.js` | `progress-manager.test.js` | `completeTask()` mükerrer kayıt engelleme; bozuk JSON içeren `sessionStorage` kurtarma; `getActiveTaskForChapter(0/1/2)` hesaplaması; `isChapterCompleted(1/2)` sınırları; `isTaskUnlocked()` gerçek kilit mantığı (etkinleştirildiğinde). |
| `canvas-engine.js` | `canvas-engine.test.js` | `getPointerPos()` fare (`clientX/Y`) ve dokunmatik (`touches`, `changedTouches`) dönüşümü; `rect.width === 0` sıfıra bölme koruması; sınır dışı koordinatların `[0, logicalWidth]` aralığına sıkıştırılması; `null` event güvenliği; `ParticleSystem` yaşam döngüsü. |
| `audio-engine.js` | `audio-engine.test.js` | Mock `AudioContext` ile `getFrequency('Do') === 261.63`, bilinmeyen notada varsayılan `261.63`; `setMuted(true)` sonrası `playNote` osilatör oluşturmamalı; `playSuccess()` 1500 ms içinde 2. çağrıyı engellemeli (`vi.useFakeTimers()`). |
| `pixi-engine.js` | `pixi-engine.test.js` | `PIXI === undefined` iken `createApplication()` hata fırlatmadan `null` dönmeli (mevcut satır 23 bug'ını yakalar!); `isSupported()` WebGL yokken `false` dönmeli; `toHexColor('#3B82F6') === 0x3B82F6`. |
| `tasks-chapter1/task1..10.js` | `chapter1-tasks.test.js` | **Task 1:** 3 tıklamada `shrinkLevels` geçişi ve 400 ms sonra `triggerComplete()`. **Task 5:** engel temizleme. **Task 6:** doğru/yanlış döngü tahmini. **Task 7:** koşullu kapı (`purple`/`yellow`). **Task 8:** ölçek sınırları ve tünel geçiş koşulu. **Task 9:** pentatonik dizi eşleşmesi. **Task 10:** simetrik ikiz fırça koordinat senkronizasyonu. |
| `tasks-chapter2/task11..22.js` | `chapter2-tasks.test.js` | **Task 11:** 0→1→0 döngüsü tamamlanmadan bitmemeli; hızlı çift tıklamada `completeTimer` iptal edilmeli (race condition testi). **Task 12–16:** 1–5 bit toplam doğruluğu. **Task 17:** binary→decimal seçenek doğrulaması. **Task 19:** hedef `14` ve LSB=0 çift sayı kuralı. **Task 20:** `shiftBits('left'/'right')` sınır taşma koruması (`activeIdx` 0..4 dışına çıkmamalı). **Task 21:** ana kilit anahtarı koşulu. **Task 22:** 5-bit final sınavı. |
| `workshop.js` | `workshop-ast.test.js` | Blok ekleme, aktif döngü içine çocuk blok yerleştirme, `moveBlockUp`/`Down`/`Out` AST tutarlılığı, `updateLoopCount` sınırları, `shouldStop` ile yürütmenin yarıda kesilmesi. |
| `adventure-path.js` | `adventure-path.test.js` | `ProgressManager` durumuna göre `is-completed` / `is-active` / `is-locked` sınıflarının atanması, ilerleme yüzdesi HUD hesaplaması, 2. Bölüm kapısı kilidinin açılması. |

---

## 4. Katman 3 & 4: Uçtan Uca (E2E), Canvas/Audio, Mobil ve Görsel Regresyon (`Playwright`)

Canvas tabanlı bir eğitim oyununda gerçek kullanıcı deneyimi yalnızca gerçek tarayıcı motorunda doğrulanabilir. `Playwright` tek bir çatıda Chromium, WebKit (iPad/iPhone Safari emülasyonu) ve mobil dokunmatik (touch) simülasyonu sunar.

### 4.1. Canvas ve Dokunmatik Etkileşim Test Stratejisi

- **Koordinat Hesaplama:** Canvas üzerindeki mantıksal koordinatlar (`640×360`), `canvas.boundingBox()` üzerinden ölçeklenerek gerçek `page.mouse.click` veya `page.touchscreen.tap` olaylarına dönüştürülür.
- **Durum Doğrulama (Flake-Free):** Yalnızca piksellere güvenmek yerine `page.evaluate(() => window.currentEngine.state)` ve `#taskHUD` metinleri üzerinden deterministik doğrulama yapılır; ardından `#celebrationModal` görünürlüğü (`toBeVisible()`) kontrol edilir.
- **Ses (Web Audio API) Testi:** Headless tarayıcıda gerçek hoparlör çıktısı yerine `page.addInitScript()` ile `window.RhythmMixer` olayları (`audio-note-played`, `audio-mute-changed`) ve `AudioContext.state` dinlenir. Örneğin:
  - Bölüm 1 görevlerinde ilk tıklamadan sonra `AudioContext.state === 'running'` ve `audio-note-played` olayı tetiklenmeli.
  - Bölüm 2 görevlerinde (`task11`–`task22`) **hiçbir** `audio-note-played` olayı tetiklenmemeli (pedagojik sessiz/röle kuralının gerçek çalışma zamanı doğrulaması!).

### 4.2. Kritik E2E Senaryo Matrisi

| Senaryo | Cihaz Profili | Doğrulanan Akış |
| :--- | :--- | :--- |
| **E2E-1: İlk Görev Tamamlama** | Desktop (`1280×720`) & iPhone 14 (`390×844`, touch) | `/Gorev/1` → Tuval ortasına 3 dokunuş → `#celebrationModal` görünür → `"Sonraki Göreve Geç"` tıklaması `/Gorev/2` açar → `sessionStorage` içinde `completed: [1]`. |
| **E2E-2: Bölüm 2 İkili Devre & Debounce** | Tablet (`768×1024`, touch) | `/Gorev/11` → Anahtara dokun (1) → Tekrar dokun (0) → 450 ms bekle → Kutlama modalı açılır; hiçbir müzikal nota olayı yayınlanmamış olmalı. |
| **E2E-3: Bit Kaydırma ve 5-Bit Sınav** | Desktop (`1280×720`) | `/Gorev/20` (2→4→8 sola kaydırma) ve `/Gorev/22` (5-bit hedef sayı oluşturma + Kontrol Et). |
| **E2E-4: Macera Haritası & İlerleme** | Mobile (`390×844`) | Görev 1 tamamlandıktan sonra `/Bolum` → Görev 1 `is-completed` yıldızlı, Görev 2 `is-active` Püskül göstergeli, SVG yol (`path`) render edilmiş, yatay taşma (`scrollWidth <= clientWidth`) yok. |
| **E2E-5: Serbest Atölye Program Çalıştırma** | Desktop (`1280×720`) | `/Atolye` → Döngü bloğu + İleri Git + Sağa Dön ekle → Çalıştır → `workshopEngine.lines.length > 0` → Durdur/Temizle. |
| **E2E-6: 22 Görev Konsol Hatası Duman Testi** | Desktop | `/Gorev/1`..`/Gorev/22` sırayla ziyaret edilir; her birinde sıfır `console.error`, sıfır `pageerror` ve canvas boyutları `> 0` doğrulanır. |

### 4.3. Görsel Regresyon ve Erişilebilirlik

- **Görsel Regresyon (`toHaveScreenshot`):** Ana sayfa, Macera Haritası (Bölüm 1 & 2), Görev 1 başlangıç/tamamlama sahnesi, Görev 11 devre sahnesi ve Kutlama Modalı için `maxDiffPixelRatio: 0.02` toleranslı (animasyonları `animations: 'disabled'` ile sabitleyerek) ekran görüntüsü karşılaştırması.
- **Erişilebilirlik (`@axe-core/playwright`):** Renk kontrastı (7–14 yaş çocuk hedef kitlesi için WCAG AA), dokunma hedefi minimum boyutu (≥ 48×48 px), modal `role="dialog"` / `aria-modal="true"` ve klavye odağı doğrulaması.

---

## 5. CI/CD Entegrasyonu ve Kalite Kapıları (GitHub Actions)

Projede henüz `.github/workflows/` bulunmamaktadır. Aşağıdaki iş akışı her Pull Request ve `main` push'unda tüm katmanları otomatik olarak çalıştırır:

```yaml
# .github/workflows/ci.yml (Önerilen Yapı)
name: CI - Build, Test & Quality Gates

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  dotnet-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '10.0.x'
      - run: dotnet restore
      - run: dotnet build --no-restore --configuration Release
      - run: dotnet test --no-build --configuration Release --collect:"XPlat Code Coverage" --logger "trx;LogFileName=test-results.trx"
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: dotnet-test-results
          path: '**/TestResults/**'

  js-unit-and-lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '24'
      - run: npm ci
      - run: npm run lint
      - run: npm run test:unit -- --coverage

  playwright-e2e:
    needs: [ dotnet-tests, js-unit-and-lint ]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '10.0.x'
      - uses: actions/setup-node@v4
        with:
          node-version: '24'
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

### Statik Analiz ve Kalite Kapıları

- **JavaScript:** `ESLint` (`no-undef`, `no-unused-vars`, `valid-typeof`, `no-unsafe-negation` — **`no-unsafe-negation` kuralı `pixi-engine.js:23` hatasını derleme anında yakalardı!**).
- **C#:** `project-a.csproj` içine `<AnalysisLevel>latest-recommended</AnalysisLevel>` ve `<TreatWarningsAsErrors>true</TreatWarningsAsErrors>` (CI'da).
- **Kapsama Eşiği:** PR birleştirme koşulu olarak C# ≥ %85, JS çekirdek modüller ≥ %70.

---

## 6. Aşamalı Uygulama Yol Haritası (4 Faz)

| Faz | Süre Tahmini | Kapsam ve Teslimatlar | Başarı Kriteri |
| :--- | :---: | :--- | :--- |
| **Faz 1: Temel Kurulum & Acil Hata Giderimi** | 1–2 Gün | `pixi-engine.js` bug düzeltmesi (veya kullanılmıyorsa temizlik); `Views/Task/Index.cshtml` ölü Razor temizliği; `project-a.UnitTests` + `project-a.IntegrationTests` (xUnit) kurulumu; `UnitTests.cs`'in ayrılması. | `dotnet test` tüm C# birim + HTTP/Security Headers entegrasyon testleriyle yeşil geçer. |
| **Faz 2: JS Birim Testleri & ESLint** | 2–3 Gün | `package.json`, `Vitest`, `ESLint` kurulumu; `ProgressManager`, `AudioEngine`, `CanvasEngine`, `AdventurePathUI`, `WorkshopEngine` AST ve 22 görev modülü için davranışsal testler. | `npm run lint` ve `npm run test:unit` sıfır hata; JS kapsamı ≥ %75. |
| **Faz 3: Playwright E2E & Mobil Akışlar** | 2–3 Gün | `playwright.config.ts` (`webServer` ile `dotnet run` otomatik başlatma); E2E-1..E2E-6 senaryoları (Desktop + Mobile Touch); 22 görev konsol hatası taraması. | Tüm kritik akışlar Chromium + mobil viewport'ta flake olmadan geçer. |
| **Faz 4: CI/CD, Görsel Regresyon & Refactor** | 1–2 Gün | `.github/workflows/ci.yml` aktivasyonu; `toHaveScreenshot` referans görselleri + `axe-core` taraması; `tasks-section2.js` ve `workshop.js`'in 500 satır altına bölünmesi. | Her PR otomatik kalite kapısından geçer; `GEMINI.md` mega-dosya ihlali kalmaz. |
