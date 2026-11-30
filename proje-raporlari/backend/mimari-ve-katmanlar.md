# 🏛️ Backend Mimarisi ve Katmanlar Denetim Raporu

**Proje:** Püskül / Ritmik Kodlar (ASP.NET Core .NET 10 MVC)  
**Denetim Kapsamı:** `Program.cs`, `project-a.csproj`, `Controllers/*`, `Models/*`, `Views/*` (backend entegrasyon noktaları), `Tests/UnitTests.cs`, `appsettings*.json`, `GEMINI.md`  
**Rol:** Backend Architect Denetçisi

---

## 📋 1. Yönetici Özeti

`project-a` uygulaması, .NET 10 (`net10.0`) üzerinde çalışan, minimal bağımlılığa sahip, hızlı prototiplenmiş bir **ASP.NET Core MVC** uygulamasıdır. Mevcut haliyle 2 bölüm ve 22 interaktif görevi başarıyla sunmakta, çift dilli (TR/EN) yönlendirme ve temel HTTP güvenlik başlıkları sağlamaktadır.

Ancak projenin 2 bölümden 6+ bölüme, kalıcı veri tabanına (PostgreSQL + Dapper) ve öğretmen/öğrenci ilerleme takibine büyümesi hedeflendiğinde mevcut mimaride **5 kritik yapısal borç** öne çıkmaktadır:

1. **Katman ve Soyutlama Eksikliği (DIP & SRP İhlali):** `Models/TaskModel.cs` dosyası hem veri modelini hem de 410+ satırlık statik seed verisi içeren `TaskRepository` sınıfını barındırmakta; Controller'lar doğrudan bu statik sınıfa bağımlı çalışmaktadır.
2. **Hardcoded Bölüm ve Görev Mantığı (OCP İhlali):** Bölüm başlıkları `ChapterController.cs` içinde, biyom yapıları `Views/Chapter/Index.cshtml` içinde, görev kontrolleri ve toplam görev sayısı (`22`) ise `Views/Task/Index.cshtml` içinde sabitlenmiştir.
3. **Test Kodunun Production Derlemesine Gömülü Olması:** `Program.cs:1-5` içindeki `--test` bayrağı ile `Tests/UnitTests.cs` doğrudan ana web assembly'sine derlenmektedir.
4. **Çifte Statik Dosya Pipeline'ı ve Şablon Kalıntıları:** `UseStaticFiles()` ile `MapStaticAssets()` birlikte çağrılmakta; `Error.cshtml` ve `Privacy.cshtml` varsayılan İngilizce şablon metinleriyle durmaktadır (`GEMINI.md` dil standardı ihlali).
5. **ViewModel Eksikliği ve Gereksiz Veri Aktarımı:** `HomeController.Index()` tüm 22 görevi View'a göndermesine rağmen View bu veriyi hiç kullanmamakta; `ChapterController` ise güçlü tipli ViewModel yerine `ViewData` kullanmaktadır.

---

## 🏗️ 2. ASP.NET Core MVC Altyapısı ve `Program.cs` Analizi

### 2.1. Proje Yapılandırması (`project-a.csproj`)
- **Dosya:** `project-a.csproj:1-18`
- **Güçlü Yönler:**
  - Modern `.NET 10` (`<TargetFramework>net10.0</TargetFramework>`, L4) kullanımı.
  - `<Nullable>enable</Nullable>` (L5) ve `<ImplicitUsings>enable</ImplicitUsings>` (L6) aktif — null referans hatalarına karşı derleme zamanı güvenliği sağlanmış.
  - Sıfır harici NuGet bağımlılığı ile düşük saldırı yüzeyi ve hızlı soğuk başlangıç (cold start).
- **Eksikler / Riskler:**
  - `project-a.csproj:11-16` arasında `Dapper` ve `Npgsql` paketleri yorum satırında bırakılmış (`GEMINI.md` Madde 3: yorum satırına alınmış bloklar).
  - Testler için ayrı bir `.csproj` (ör. `project-a.Tests.csproj`) oluşturulmamış; `Tests/UnitTests.cs` ana proje içinde derleniyor.

### 2.2. Uygulama Başlangıcı ve Middleware Pipeline (`Program.cs`)
- **Dosya:** `Program.cs:1-47`

```mermaid
flowchart TD
    A["HTTP Request"] --> B{"args.Contains('--test')?\nProgram.cs:1-5"}
    B -->|Evet| T["TestRunner.RunAllTests()\n(Console Exit)"]
    B -->|Hayır| C["ExceptionHandler & HSTS\n(Non-Dev) Program.cs:15-20"]
    C --> D["UseHttpsRedirection\nProgram.cs:22"]
    D --> E["Inline Security Headers Middleware\nProgram.cs:25-32"]
    E --> F["UseStaticFiles()\nProgram.cs:34 ⚠️"]
    F --> G["UseRouting()\nProgram.cs:35"]
    G --> H["UseAuthorization()\nProgram.cs:37 (Politika Yok)"]
    H --> I["MapStaticAssets()\nProgram.cs:39 ⚠️"]
    I --> J["MapControllerRoute (default)\nProgram.cs:41-44"]
```

| Satır Referansı | Bulgu | Değerlendirme |
|---|---|---|
| `Program.cs:1-5` | `if (args.Contains("--test"))` ile `TestRunner.RunAllTests()` çağrısı | **Risk (Yüksek):** Test kodu production binary (`project-a.dll`) içine dahil ediliyor. CI/CD araçları (TRX/JUnit, code coverage) ile uyumsuz ve `WebApplicationFactory` ile gerçek HTTP/middleware entegrasyon testi yapılamıyor. |
| `Program.cs:10` | Yalnızca `builder.Services.AddControllersWithViews();` kayıtlı | **Eksik (Yüksek):** Hiçbir domain servisi, repository arayüzü, cache, health check veya rate limiter DI container'a kayıtlı değil. |
| `Program.cs:25-32` | Inline Security Headers Middleware | **Güçlü Yön + İyileştirme:** `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` eklenmiş olması olumlu. Ancak: (1) `Headers.Append` yerine `Headers[key] = value` kullanılmalı (olası çift başlık riskini önlemek için); (2) `Content-Security-Policy` (CSP) eksik; (3) Middleware ayrı bir sınıfa (`Middleware/SecurityHeadersMiddleware.cs`) taşınmalı (SRP). |
| `Program.cs:34, 39, 44` | `app.UseStaticFiles()` ve `app.MapStaticAssets()` + `.WithStaticAssets()` birlikte kullanılmış | **Risk (Orta):** .NET 9/10'da `MapStaticAssets()` build zamanında sıkıştırılmış (gzip/brotli) ve fingerprint'li statik dosya sunumu yapar. `UseStaticFiles()` öncesinde çalıştığı için `wwwroot` isteklerini yakalayıp `MapStaticAssets()` optimizasyonlarını (sıkıştırma, immutable cache header) devre dışı bırakabilir. |
| `Program.cs:37` | `app.UseAuthorization()` çağrısı | **Gözlem (Düşük):** `AddAuthentication()` veya `[Authorize]` kullanımı henüz yok; ileride öğretmen/admin paneli eklenene kadar no-op olarak çalışıyor. |
| `Program.cs:15-20` | Hata sayfası `/Home/Error` | **İhlal (Orta):** `Views/Shared/Error.cshtml:1-25` tamamen varsayılan İngilizce şablon metinleri içeriyor (`GEMINI.md` Madde 4 ihlali). Ayrıca 404 durumları için `app.UseStatusCodePagesWithReExecute(...)` yapılandırılmamış. |

---

## 🧭 3. Yönlendirme (Routing) Mimarisi

Uygulama, conventional routing (`Program.cs:41-44`) ile Controller bazlı attribute routing'i bir arada kullanmaktadır:

| Controller | Dosya & Satır | Tanımlı Rotalar | Gözlem |
|---|---|---|---|
| `HomeController` | `Program.cs:41-44` | `/`, `/Home/Index`, `/Home/Privacy`, `/Home/Error` | Varsayılan şablon rotası. `/Home/Privacy` boş şablon sayfası. |
| `ChapterController` | `Controllers/ChapterController.cs:8-11` | `Bolum`, `Bolum/{id:int?}`, `Chapter`, `Chapter/{id:int?}` | Çift dilli erişim iyi düşünülmüş; `int?` constraint'i güvenli. |
| `TaskController` | `Controllers/TaskController.cs:8-13` | `Gorev`, `Gorev/{id:int}`, `Gorev/Index/{id:int?}`, `Task`, `Task/{id:int}`, `Task/Index/{id:int?}` | 6 farklı rota aynı action'a işaret ediyor. |
| `WorkshopController` | `Controllers/WorkshopController.cs:7-10` | `Atolye`, `Atolye/Index`, `Workshop`, `Workshop/Index` | 4 farklı rota aynı action'a işaret ediyor. |

### Routing Bulguları ve Riskler
1. **Kanonik URL Eksikliği:** Aynı görev `/Gorev/1`, `/Gorev/Index/1`, `/Task/1` ve `/Task/Index/1` adreslerinden `200 OK` ile servis edilmektedir. Kanonik yönlendirme (`301`) veya `<link rel="canonical">` bulunmaması SEO ve analitik takibinde parçalanma yaratır.
2. **Geçersiz ID'lerde Sessiz 302 Yönlendirme:** `TaskController.cs:16-25` (`id < 1` veya `task == null`) ve `ChapterController.cs:19-22` (`!validChapters.Contains(id.Value)`) geçersiz isteklerde loglama yapmadan sessizce `id = 1`'e yönlendirmektedir. Çocuk kullanıcı için yumuşak geçiş (graceful fallback) faydalı olsa da, kırık bağlantıları tespit etmek için `ILogger.LogWarning` kaydı eklenmelidir.
3. **View'larda Hardcoded URL'ler:** `Views/Chapter/Index.cshtml:92,149` (`/Gorev/@task.Id`), `Views/Task/Index.cshtml:25,31,37` (`/Gorev/@Model.PreviousId`, `/Atolye`) ve `Views/Home/Index.cshtml:60` (`/Bolum`) gibi yerlerde Tag Helper (`asp-controller`/`asp-action`/`asp-route-id`) yerine string URL kullanılmıştır. Rota değişikliğinde kırılma riski taşır.

---

## 🎮 4. Controller Katmanı Detaylı İnceleme

### 4.1. `HomeController` (`Controllers/HomeController.cs:1-32`)
- **Ölü Bağımlılık (`L9-14`):** `ILogger<HomeController> _logger` enjekte edilmiş ancak sınıf içinde **hiç kullanılmamış** (`GEMINI.md` Madde 3: ölü kod).
- **Gereksiz Veri Çekimi (`L16-20`):** `var tasks = TaskRepository.GetAll(); return View(tasks);` ile 22 görevin kopyası View'a geçiriliyor, ancak `Views/Home/Index.cshtml:1-68` `@model`'i hiç kullanmıyor.
- **Şablon Kalıntısı (`L22-25`):** `Privacy()` action'ı ve `Views/Home/Privacy.cshtml:1-6` İngilizce placeholder metinle duruyor ("Use this page to detail your site's privacy policy.").

### 4.2. `ChapterController` (`Controllers/ChapterController.cs:1-36`)
- **Her İstekte Tekrarlanan Hesaplama (`L14-17`):**
  ```csharp
  var validChapters = TaskRepository.GetAll()
      .Select(t => t.ChapterId)
      .Distinct()
      .ToHashSet();
  ```
  Her HTTP isteğinde tüm görev listesi kopyalanıp (`ToList()`) taranarak geçerli bölüm seti üretiliyor.
- **Hardcoded Bölüm Başlıkları — OCP İhlali (`L28-30`):**
  ```csharp
  ViewData["ChapterTitle"] = id.HasValue
      ? (id.Value == 1 ? "1. Bölüm: Temel Etkileşimler" : (id.Value == 2 ? "2. Bölüm: İkili (Binary) Sayı Sistemi ve Devreler" : $"{id.Value}. Bölüm"))
      : "Püskül'ün Macera Patikası";
  ```
  Yeni bir bölüm (ör. 3. Bölüm) eklendiğinde hem `ChapterController.cs:28-30` hem de `Views/Chapter/Index.cshtml:9-10, 69-150` (`chapter1Tasks`, `chapter2Tasks` ve biyom isimleri) manuel değiştirilmek zorundadır.
- **Zayıf Tipli `ViewData` (`L27-31`):** `ChapterViewModel` yerine magic string `ViewData` kullanılmış, bu da View tarafında cast (`ViewData["ChapterId"] as int? ?? 0`, `Views/Chapter/Index.cshtml:3`) zorunluluğu doğurmuş.

### 4.3. `TaskController` (`Controllers/TaskController.cs:1-30`)
- **Güçlü Yön:** Kısa, okunabilir ve tek bir action'a odaklanmış.
- **Eksikler:**
  - `TaskRepository.GetById(id)` (L21) statik çağrısına doğrudan bağımlı (DIP ihlali).
  - Toplam görev sayısını View'a aktarmadığı için `Views/Task/Index.cshtml:18` içinde `🎯 Görev @Model.Id / 22` değeri hardcoded kalmış.
  - `Views/Task/Index.cshtml:60-268` arası 200+ satırlık `if (Model.Id == ...)` zinciri ve `L331-358` arası bölümdeki tüm görev JS dosyalarının tek tek yüklenmesi (tek bir görev açılırken 10-12 JS dosyası birden indiriliyor) sunucu-istemci sözleşmesinin zayıf kaldığını gösteriyor.

### 4.4. `WorkshopController` (`Controllers/WorkshopController.cs:1-16`)
- Minimal yapıda (`return View();`). İleride serbest atölye çalışmalarının kaydedilmesi veya şablon yüklenmesi için servis/API katmanı hazır değil.

---

## 📦 5. `TaskModel` ve `TaskRepository` Tasarım Analizi

**Dosya:** `Models/TaskModel.cs` (446 satır)

### Güçlü Yönler
- `TaskModel` (L6-24) pedagojik alanları (`Concept`, `ConceptBadge`, `Instruction`, `SoundInfo`, `PedagogicOutcome`, `Hint`) net ve anlamlı İngilizce property isimleriyle tanımlamış.
- Tüm string alanlar `string.Empty` veya anlamlı varsayılanlarla başlatıldığı için nullable uyarıları önlenmiş.
- `GetById(int id)` (L444) `id <= 0` için erken dönüş guard'ı içeriyor.

### Kritik Mimari Eksikler ve Riskler

| # | Bulgu | Konum | Etki / Risk |
|---|---|---|---|
| 1 | **SRP İhlali & Büyüyen Mega Dosya Riski** | `Models/TaskModel.cs:6-445` | Veri modeli (`TaskModel`), veri erişim sınıfı (`TaskRepository`) ve 410+ satırlık sabit müfredat verisi tek dosyada. 6 bölüm (~60 görev) eklendiğinde dosya 1.300+ satırı aşarak `GEMINI.md` Madde 2 sınırını ciddi biçimde ihlal edecektir. |
| 2 | **DIP İhlali (`static class TaskRepository`)** | `Models/TaskModel.cs:26` | Arayüz (`ITaskRepository`) ve DI kaydı yok. Controller'lar somut statik sınıfa kilitli; PostgreSQL/Dapper geçişinde tüm Controller'lar ve testler kırılacaktır. |
| 3 | **Paylaşılan Mutable Nesne Sızıntısı** | `Models/TaskModel.cs:6-24, 440-444` | `GetAll()` listeyi kopyalasa da (`Tasks.ToList()`), içerideki `TaskModel` nesneleri mutable (`public set`). Herhangi bir katmanda bir görev nesnesinin özelliği değiştirilirse tüm kullanıcıların gördüğü paylaşılan in-memory durum bozulur. |
| 4 | **`ChapterModel` Varlığının Olmaması** | `Models/TaskModel.cs:9` | Bölümler yalnızca `int ChapterId` ile temsil ediliyor; bölüm başlığı, açıklaması ve biyom teması Controller ve View'a dağılmış durumda. |
| 5 | **Domain ve Sunum Verisinin Karışması** | `Models/TaskModel.cs:14-16` | `Icon`, `ColorTheme`, `BgGradient` gibi CSS/UI değerleri çekirdek domain modeline gömülmüş. |
| 6 | **Kırılgan Linked-List Zinciri (`PreviousId`/`NextId`)** | `Models/TaskModel.cs:22-23, 45-46, 435-436` | Her göreve önceki/sonraki ID elle girilmiş. Araya görev eklendiğinde veya sıralama değiştiğinde zincir kopma riski yüksek. |
| 7 | **O(N) Arama ve Her Çağrıda Allocation** | `Models/TaskModel.cs:440-444` | `GetById` her istekte `FirstOrDefault` ile listeyi tarıyor; `GetAll` ve `GetByChapter` her istekte yeni `List<TaskModel>` tahsis ediyor. |
| 8 | **Tutarsız Seed Tanımı** | `Models/TaskModel.cs:30-209` vs `210-437` | Görev 1-10'da `ChapterId` varsayılan değere (`= 1`) bırakılmış, Görev 11-22'de açıkça `ChapterId = 2` yazılmış. |

---

## ⚖️ 6. `GEMINI.md` Standartlarına Uyumluluk Denetimi

| Prensip (`GEMINI.md`) | Durum | Kanıt ve Açıklama |
|---|---|---|
| **1.1. Single Responsibility (SRP)** | 🔴 Zayıf | `Models/TaskModel.cs` hem entity hem repository hem seed data barındırıyor. `Program.cs` test çalıştırıcı + inline security middleware + hosting sorumluluklarını karıştırıyor. |
| **1.2. Open/Closed (OCP)** | 🔴 Zayıf | `ChapterController.cs:28-30` (bölüm başlıkları), `Views/Chapter/Index.cshtml:9-10` (bölüm filtreleri) ve `Views/Task/Index.cshtml:60-268` (görev kontrolleri) yeni bölüm/görev eklendiğinde doğrudan değiştirilmek zorunda. |
| **1.3. LSP & ISP** | 🟡 Eksik | Henüz hiçbir arayüz (`ITaskRepository`, `IChapterRepository`, `ICurriculumService`) tanımlanmamış. |
| **1.4. Dependency Inversion (DIP)** | 🔴 Zayıf | Tüm Controller'lar `TaskRepository` statik sınıfına doğrudan bağımlı (`HomeController.cs:18`, `ChapterController.cs:14,25`, `TaskController.cs:21`). |
| **2. Mega Dosya / Spagetti Kaçınma** | 🟡 Orta Risk | `Models/TaskModel.cs` (446 satır) ve `Tests/UnitTests.cs` (431 satır) 500 satır eşiğine dayanmış durumda; `Views/Task/Index.cshtml` (364 satır) aşırı `if/else if` dallanması içeriyor. |
| **3. KISS / YAGNI / DRY** | 🟡 Orta | `HomeController._logger` kullanılmıyor (`HomeController.cs:9`), `HomeController.Privacy` boş şablon (`HomeController.cs:22`), `project-a.csproj:11-16` yorum satırına alınmış paketler içeriyor, `Program.cs:34` ve `L39` statik dosya sunumunu tekrarlıyor. |
| **4. Dil Ayrımı (Kod: EN / Arayüz: TR)** | 🟡 Kısmen Uyumlu | C# sınıf, metot ve değişken isimleri temiz İngilizce. **İhlaller:** `Views/Shared/Error.cshtml:1-25` ve `Views/Home/Privacy.cshtml:1-6` İngilizce kullanıcı metinleri içeriyor. |

---

## 🛠️ 7. Önerilen Hedef Mimari ve Refactoring Yol Haritası

### 7.1. Önerilen Katmanlı Yapı

```mermaid
flowchart LR
    subgraph Presentation["Presentation Layer (MVC)"]
        C1["HomeController"]
        C2["ChapterController"]
        C3["TaskController"]
        C4["WorkshopController"]
        VM["ViewModels\n(ChapterViewModel, TaskPageViewModel)"]
    end

    subgraph Application["Application / Abstractions"]
        S1["ICurriculumService"]
        R1["ITaskRepository"]
        R2["IChapterRepository"]
    end

    subgraph Infrastructure["Infrastructure / Data"]
        IN1["InMemoryTaskRepository\n(JSON Seed + FrozenDictionary)"]
        IN2["DapperTaskRepository\n(PostgreSQL - Faz 2)"]
        MW["SecurityHeadersMiddleware"]
    end

    C2 & C3 --> S1
    C2 & C3 --> VM
    S1 --> R1 & R2
    R1 -.-> IN1
    R1 -.-> IN2
```

### 7.2. Somut Refactoring Adımları (Önceliklendirilmiş)

#### 🔴 P0 — Acil / Temel Mimari Düzeltmeler
1. **Repository Soyutlaması ve Dosya Ayrımı (DIP + SRP):**
   - `Models/TaskModel.cs` dosyasını böl:
     - `Models/Entities/TaskItem.cs` (tercihen `sealed record` veya `init`-only property'lerle immutable).
     - `Models/Entities/Chapter.cs` (`Id`, `Title`, `Description`, `BiomeKey`, `BiomeName`, `SortOrder`).
     - `Repositories/Abstractions/ITaskRepository.cs` (`GetAllAsync`, `GetByChapterAsync`, `GetByIdAsync`, `GetTotalCountAsync`, `GetAdjacentIdsAsync`).
     - `Repositories/InMemory/InMemoryTaskRepository.cs` (`FrozenDictionary<int, TaskItem>` ile O(1) lookup) ve müfredat verisinin `Data/curriculum-seed.json` dosyasına taşınması.
   - `Program.cs` içinde `builder.Services.AddSingleton<ITaskRepository, InMemoryTaskRepository>();` ile DI kaydı yap.
2. **Test Projesinin Ayrılması:**
   - `Tests/UnitTests.cs` kodunu ayrı bir `project-a.Tests` (`xUnit` + `Microsoft.AspNetCore.Mvc.Testing`) projesine taşı ve `Program.cs:1-5` içindeki `args.Contains("--test")` bloğunu kaldır.
3. **Statik Dosya Pipeline Çakışmasının Giderilmesi:**
   - `Program.cs:34`'teki `app.UseStaticFiles()` çağrısını kaldırıp yalnızca .NET 10'un `app.MapStaticAssets()` (L39) mekanizmasını kullan (eğer runtime'da dinamik yüklenen dosya yoksa).
4. **Dil Standardı ve Şablon Temizliği (`GEMINI.md` Madde 3 & 4):**
   - `Views/Shared/Error.cshtml` dosyasını çocuk/kullanıcı dostu Türkçe hata sayfasına dönüştür.
   - Kullanılmayan `HomeController.Privacy()` ve `Views/Home/Privacy.cshtml` kaldır veya Türkçe gizlilik/KVKK metniyle doldur.
   - `HomeController._logger` ölü alanını temizle veya anlamlı loglamada kullan; `HomeController.Index()` gereksiz `TaskRepository.GetAll()` çağrısını kaldır.

#### 🟠 P1 — Orta Vadeli Yapısal İyileştirmeler
5. **Güçlü Tipli ViewModel'ler ve OCP Uyumu:**
   - `ChapterViewModel` (`Chapters`, `SelectedChapter`, `TasksByChapter`) ve `TaskPageViewModel` (`Task`, `TotalTaskCount`, `PreviousTaskId`, `NextTaskId`, `ScriptFiles`) oluştur.
   - `ChapterController.cs:28-30`'daki ternary zincirini ve `Views/Chapter/Index.cshtml`'deki hardcoded `chapter1Tasks`/`chapter2Tasks` ayrımını `foreach (var chapter in Model.Chapters)` döngüsüne çevir.
   - `Views/Task/Index.cshtml:18`'deki sabit `/ 22` ifadesini `@Model.TotalTaskCount` yap; yalnızca ilgili görevin JS dosyasını (`task{Model.Id}.js`) yükle.
6. **Güvenlik Başlıkları Middleware Ayrımı ve CSP:**
   - `Program.cs:25-32` bloğunu `Middleware/SecurityHeadersMiddleware.cs` sınıfına taşı, `Headers[key] = value` kullan ve Google Fonts / inline script gereksinimlerine uygun bir `Content-Security-Policy` başlığı ekle.
7. **Rota ve Loglama İyileştirmesi:**
   - `TaskController` ve `ChapterController`'a `ILogger` enjekte ederek geçersiz ID yönlendirmelerini `LogWarning` ile izle.
   - Kanonik URL politikası belirle (ör. Türkçe `/Gorev/{id}` kanonik, İngilizce `/Task/{id}` `301` yönlendirme) ve View'larda Tag Helper kullan.

#### 🟢 P2 — İleri Düzey / Büyüme Hazırlığı
8. **`PreviousId`/`NextId` Dinamik Hesaplaması:**
   - Sabit `PreviousId`/`NextId` alanlarını kaldırıp `ChapterId` + `SortOrder` sırasına göre servis katmanında dinamik hesapla.
9. **Sunum ve Domain Ayrımı:**
   - `ColorTheme`, `BgGradient` gibi CSS bilgilerini tema/sunum haritasına (`ThemeRegistry` veya CSS custom properties) taşıyarak domain modelini sadeleştir.
