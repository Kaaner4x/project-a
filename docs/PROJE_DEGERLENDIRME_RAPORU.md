# 🐍 Püskül Python Akademi — Kapsamlı Teknik, Güvenlik, Mimari, Pedagoji ve Ürün Değerlendirme Raporu

**Değerlendirme Tarihi:** 17 Aralık 2026  
**İncelenen Sistem:** Püskül Python Akademi (`project-a.sln` — 4 Projeli .NET 10 N-Tier MVC + SQLite WAL LMS + LÖVE2D/Lua WebAssembly + SVG Fallback + 10 Görev / 30 Aşama A–F Kapılı Python 3 Müfredatı)  
**Denetim Kapsamı:** Salt-okunur uçtan uca inceleme (Backend, Veritabanı, Frontend/UI-UX/A11y/PWA, LÖVE2D Oyun Motoru, Güvenlik & KVKK, DevOps/CI-CD/Altyapı, Test/QA & Kod Kalitesi, Ürün/Pedagoji/Analitik/SEO)  
**Canlı Test Referansı:** `dotnet build -c Release` (**0 uyarı, 0 hata**), `.NET --test` (**283/283 PASS**), `Node.js verify-python-questions.mjs` (**21/21 PASS**), `LÖVE2D --selftest` (**8/8 PASS**) — **Toplam 312/312 PASS**

---

## 1. Yönetici Özeti ve Genel Olgunluk Skoru

**Püskül Python Akademi**, 5–8. sınıf ve BİLSEM öğrencilerine gerçek Python 3 (`if / elif / else`, `for`, karşılaştırmalar) okuryazarlığını tamamen klavyesiz ve koordinatsız bir görsel dünya (A–F kapılı **Yol Ayrımı / PathFork**) üzerinde öğreten, 4 projeli temiz N-Tier mimariye (`ProjectA.Web → Services → Data → Domain`), sıfır harici CDN bağımlılığına, parametreli SQLite sorgularına, LÖVE2D/WebAssembly + SVG çift sahne motoruna ve 3 yönlü araştırma analitiği ile 5 sayfalı sıfır bağımlılıklı OpenXML `.xlsx` çıktısına sahip güçlü bir eğitim-araştırma platformudur.

Bununla birlikte, **canlı okul / üretim (production) yayını öncesinde mutlaka giderilmesi gereken 7 adet P0 (Acil / Engelleyici) bulgu** tespit edilmiştir:
1. **Yetki Ayrımı ve 2FA Atlama (`AdminController.cs`):** `/Admin/*` yalnızca `[Authorize]` ile korunuyor; herhangi bir normal öğretmen tüm öğrencileri görebilir, sıfırlayabilir, silebilir ve Excel'e aktarabilir; ayrıca `POST /Admin/Giris` 2FA/OTP'yi atlıyor.
2. **Üretimde Varsayılan Admin Parolası (`Program.cs:168-173`, `render.yaml`):** `ADMIN_PASSWORD` tanımlı olmadığında üretimde `admin@puskul.local` / `PuskulAdmin123` hesabı 2FA kapalı oluşturuluyor.
3. **Render Free Plan Ephemeral Disk Veri Kaybı (`render.yaml:5,12-15`):** Kalıcı disk (`disk:`) olmadığından her deploy, restart veya container uykusunda hem SQLite veritabanı (`puskul.db`) hem DataProtection oturum anahtarları siliniyor; yedekleme/DR stratejisi bulunmuyor.
4. **Service Worker `/admin` Önbellek Sızıntısı (`wwwroot/sw.js:4,78-95`):** `NO_CACHE_PREFIXES` listesinde `'/admin'` eksik; hassas öğrenci ve araştırma verisi içeren `/Admin/Panel` ve `/Admin/Ogrenci/...` sayfaları istemci önbelleğine yazılabiliyor.
5. **Görev 1 İlk Açılış Rehberi (`PuskulGuide`) Kırık (`python-puskul-guide.js:20-42,257-279`):** Eski `fill` modunda kalmış; gizli `#pyTokenBankArea`'yı hedefliyor ve `predict` modundaki Görev 1'de hata üreterek başarısız oluyor.
6. **`hint` Telemetrisi Hiç Gönderilmiyor (`python-academy-controller.js:184-195,461-475`):** `💬 Anlam` sözlüğü tıklamaları sunucuya bildirilmediği için bilimsel araştırma analitiğinde ve Excel'de `İpucu` sütunu daima `0` kalıyor.
7. **CI/CD ve HTTP/E2E Test Boşlukları (`.github/workflows/ci.yml:34-36`):** Node.js (21 test) ve LÖVE2D (8 test) paketleri CI'da hiç çalışmıyor; HTTP entegrasyon (`WebApplicationFactory`) ve tarayıcı E2E kapsamı `%0`.

### Genel Olgunluk Skoru Tablosu

| Alan | Puan (10 Üzerinden) | Seviye | Kısa Değerlendirme |
|---|---:|---|---|
| **Backend Mimarisi** | **7.5 / 10** | İyi | 4 projeli N-Tier/DIP uyumu, PBKDF2/SecurityStamp, rate limiting ve sıfır bağımlılıklı OpenXML `.xlsx` güçlü; senkron I/O, N+1, eksik `ILogger` ve 50-görev kalıntıları giderilmeli. |
| **Frontend, UI/UX, A11y & PWA** | **7.2 / 10** | İyi | Modüler JS, temiz 10 görevli akış ve PWA temeli sağlam; `/admin` SW sızıntısı, 6,5 MB gereksiz Bootstrap `.map`/`.rtl` dosyaları, odak tuzağı/skip-link eksikleri ve 1.000+ satır CSS dosyaları iyileştirilmeli. |
| **Güvenlik & KVKK** | **6.5 / 10** | Orta-İyi | %100 parametreli SQL, 0 `@Html.Raw`/XSS, Teacher IDOR koruması ve sıkı `postMessage` origin kontrolü güçlü; Admin rol/2FA açığı (P0), default admin şifresi (P0), XFF rate-limit atlama ve CSP `'unsafe-inline'` kapatılmalı. |
| **Oyun Motoru (LÖVE2D & Lua)** | **6.5 / 10** | Orta-İyi | Koordinatsız saf Lua motoru, SVG fallback ve iki yönlü köprü zarif; ancak 5,18 MB WASM precache, `stage.html` inline JS, `maximum-scale=1`, iframe timeout/sandbox eksikliği ve A–F kapı selftest eksikliği (%0) giderilmeli. |
| **Ürün, Pedagoji, Analitik & SEO** | **6.5 / 10** | Orta-İyi | 10 görev × 3 aşama sarmal kurgu, kilitli transfer sınavı ve 5 sayfalı bilimsel Excel çok değerli; kırık Görev 1 rehberi (P0), kayıp `hint`/`stage_won` telemetrisi, tek tip `predict` modu ve eksik SEO altyapısı (4.5/10) tamamlanmalı. |
| **Veritabanı (SQLite & Veri)** | **5.5 / 10** | Orta | WAL + `foreign_keys` + atomik upsert iyi; ancak Render ephemeral disk veri kaybı (P0), backup/DR yokluğu (P0), senkron I/O kilidi, eksik analitik indeksler ve transaction/migration eksikleri kritik. |
| **DevOps, CI/CD & Gözlemlenebilirlik** | **5.5 / 10** | Orta | Multi-stage non-root Dockerfile, CodeQL/Gitleaks/Dependabot ve `/health/*` iyi temel; ancak `.dockerignore` eksikliği, kırıcı olmayan Trivy (`exit-code: 0`), CI'da eksik Node/Lua testleri ve neredeyse sıfır `ILogger`/metrik/alarm puanı düşürüyor. |
| **Test, QA & Kod Kalitesi** | **5.5 / 10** | Orta | 312 canlı test yeşil geçiyor; ancak HTTP/E2E/SQLite yük testleri %0, `selftest.lua` ve `verify-python-questions.mjs:254` A–F kapılarını eksik kapsıyor, `--test` koşucusu üretim DLL'ine gömülü. |
| **GENEL ORTALAMA** | **6.3 / 10** | **Pilot Hazır / Prod Öncesi P0 Gerekli** | **Eğitim çekirdeği ve mühendislik temeli güçlü; 7 P0 bulgunun çözümüyle okul/araştırma canlı yayınına hazır hâle gelir.** |

---

## 2. Proje Mimarisi ve Teknoloji Envanteri

### Sistem ve Katman Mimarisi

```mermaid
flowchart TD
    subgraph Client["İstemci Katmanı (Tarayıcı / Mobil / PWA)"]
        UI["Razor Views + Vanilla JS + CSS"]
        SW["Service Worker (sw.js) & manifest.json"]
        AST["PythonAstRunner + PathForkEngine (SVG Fallback)"]
        WASM["LÖVE2D WebAssembly iframe (stage.html + love.wasm)"]
        UI --> AST
        UI <-->|"postMessage (Same-Origin)"| WASM
        UI --- SW
    end

    subgraph Web["ProjectA.Web (.NET 10 ASP.NET Core MVC)"]
        MW["SecurityHeadersMiddleware + RateLimiter + CookieAuth"]
        CTRL["Controllers (Home, Academy, StudentJoin, Admin, Teacher, TeacherAccount)"]
        HC["HealthChecks (/health/live, /health/ready)"]
        MW --> CTRL
    end

    subgraph Services["ProjectA.Services (İş Mantığı — ASP.NET Bağımsız)"]
        SVC["Curriculum, StudentSession, TeacherAuth, Classroom, Analytics, ResearchAnalytics, ExcelExport, ReportExport, SmtpEmailSender"]
    end

    subgraph Data["ProjectA.Data (Veri Erişimi)"]
        REPO["Sqlite*Repository & InMemoryPythonTaskRepository"]
        FACT["SqliteConnectionFactory (WAL, FK, BusyTimeout)"]
        REPO --> FACT
    end

    subgraph Domain["ProjectA.Domain (Saf POCO Varlıklar)"]
        ENT["PythonTask, Teacher, Classroom, Student, StudentTaskStat"]
    end

    DB[("SQLite DB (App_Data/puskul.db) + DataProtection Keys")]
    MAIL["SMTP / Brevo / Resend / Webhook"]

    Client -->|"HTTPS + Cookie + Telemetry JSON"| Web
    Web --> Services
    Services --> Data
    Data --> Domain
    Services --> Domain
    FACT --> DB
    SVC --> MAIL
```

### Teknoloji Envanteri

| Katman | Teknoloji / Bileşen | Konum / Not |
|---|---|---|
| **Runtime & Framework** | .NET 10 SDK (`global.json`), ASP.NET Core MVC | `project-a.sln` (4 proje: Domain, Data, Services, Web) |
| **Veritabanı** | SQLite (`Microsoft.Data.Sqlite`), WAL modu | `src/ProjectA.Data/Sqlite/SqliteConnectionFactory.cs` |
| **Frontend** | Razor `.cshtml`, Vanilla JS (ES6), Bootstrap 5, Custom CSS, PWA | `src/ProjectA.Web/Views/`, `src/ProjectA.Web/wwwroot/` |
| **Oyun Motoru** | Lua / LÖVE2D 11.4 (`love.js` WASM + `lovec.exe` desktop) + SVG Fallback | `game/love/`, `scripts/build-love.mjs`, `wwwroot/love/` |
| **Dışa Aktarım** | Sıfır bağımlılıklı OpenXML `.xlsx` (5 sayfa) & UTF-8 BOM `.csv` | `ExcelExportService.cs`, `ReportExportService.cs` |
| **E-posta** | SMTP / Brevo API / Resend API / Webhook | `SmtpEmailSender.cs` |
| **Dağıtım & CI/CD** | Multi-stage non-root `Dockerfile`, `render.yaml`, GitHub Actions (`ci`, `codeql`, `security-scan`), `dependabot.yml` | Kök dizin & `.github/` |
| **Otomatik Testler** | Custom `.NET --test` (283), Node.js `verify-python-questions.mjs` (21), LÖVE2D `--selftest` (8) | `src/ProjectA.Web/Tests/`, `tests/`, `game/love/src/selftest.lua` |

---

## 3. Alan Bazlı Detaylı Değerlendirme

### 3.1. Backend Mimarisi — **7.5 / 10**

#### ✅ Güçlü Yönler
- **4 Projeli N-Tier & DIP Uyumu (`GEMINI.md`):** `ProjectA.Web → Services → Data → Domain` bağımlılık akışı derleyici düzeyinde korunuyor; tüm servis ve repository'ler arayüzler üzerinden DI'a kayıtlı (`src/ProjectA.Web/Program.cs:42-59`).
- **Kriptografi, Oturum ve İstek Güvenliği:** PBKDF2-SHA256 (`100_000` şifre / `30_000` OTP iterasyon) ve `CryptographicOperations.FixedTimeEquals` (`src/ProjectA.Services/Implementations/TeacherAuthService.cs:14-15,485-510`), `SecurityStamp` doğrulaması (`Program.cs:81-102`), global `AutoValidateAntiforgeryTokenAttribute` (`Program.cs:143`) ve `auth`/`join`/`telemetry` hız sınırları (`Program.cs:106-139`) aktif.
- **Sıfır Bağımlılıklı OpenXML `.xlsx` Üretimi:** `src/ProjectA.Services/Implementations/ExcelExportService.cs:10-292` harici NuGet paketi olmadan 5 sayfalı geçerli `.xlsx` dosyası üretiyor.

#### ❌ Hatalı / Riskli Noktalar (Bug)
- **[P0]** **Parola Rotasyonu Körlüğü & Hayalet Öğretmen Kaydı (`TeacherAuthService.cs:437-441`, `StudentSessionService.cs:242-255`):** `TeacherAuthService.EnsureVerifiedTeacher` (`L437-441`) kullanıcı zaten varsa `ADMIN_PASSWORD` ortam değişkeni değişse dahi parolayı güncellemeden mevcut kaydı döndürür. Ayrıca `StudentSessionService.EnsureDefaultResearchClassroom` (`L242-255`) sabit kodlanmış `"admin@puskul.local"`/`"test@puskul.edu.tr"` adreslerini arar; `ADMIN_USERNAME` özelleştirilirse `PasswordHash = ""` olan ikinci bir hayalet `Teacher` kaydı oluşturur.
- **[P1]** **Yetkisiz Yönlendirme Uyuşmazlığı (`Program.cs:75`):** Global `LoginPath = "/Admin/Giris"` tanımlı olduğundan oturum açmamış bir kullanıcı `/Ogretmen/Panel` adresine gittiğinde `/Ogretmen/Giris` yerine 2FA'yı atlayan `/Admin/Giris` sayfasına yönlendirilir.
- **[P1]** **Tamamen Senkron SQLite I/O & Çoklu Yazma Çekişmesi:** Tüm repository metotları senkron (`ExecuteReader`, `ExecuteNonQuery`, `ExecuteScalar` — `SqliteTeacherRepository.cs`, `SqliteStudentProgressRepository.cs`, `SqliteClassroomRepository.cs`, `SqliteStudentRepository.cs`). `StudentSessionService.RecordTelemetry` (`src/ProjectA.Services/Implementations/StudentSessionService.cs:220-231`) her telemetri olayında 2 ayrı bağlantı açıp ardışık yazma (`RecordEvent` + `TouchLastActive`) yapıyor; 30+ öğrencilik sınıf yükünde thread-pool blokajı ve `SQLITE_BUSY` riski doğuyor.
- **[P1]** **`ExcelExportService.NeutralizeFormula` Eksik Boşluk/Kontrol Karakteri Koruması (`src/ProjectA.Services/Implementations/ExcelExportService.cs:273-278`):** Yalnızca `value[0]` kontrolü yapılıyor (`ReportExportService.cs:95-96`'daki `TrimStart()` ile `\t`/`\r`/`\n` kontrolü yok); önde boşluklu `" +1+1"` gibi değerler formül korumasını atlatabiliyor.
- **[P2]** **Eski 50-Görev Kalıntıları:** Mevcut müfredat 10 görev olmasına rağmen `ClassroomAnalyticsService.cs:47-49` hâlâ `1..15 / 16..30 / 31..50` bölüm aralıklarını hesaplıyor; `ReportExportService.cs:25-27` CSV çıktısında `/15`, `/15`, `/20` yazıyor; `ClassroomService.cs:62-63` ve `SqliteClassroomRepository.cs:76-77,119-120` hedef görev aralığını `50` ile sınırlıyor.
- **[P2]** **Sabit Kodlanmış Görev Sayısı (`10`) — OCP İhlali:** `StudentJoinController.cs:107` (`totalTasks = 10`) ve `StudentSessionService.cs:195,205` (`taskId > 10`) `ICurriculumService.GetTotalTaskCount()` yerine sabit `10` kullanıyor.

#### ⚠️ Eksikler (Missing)
- **[P1]** **Yapılandırılmış Loglama ve Denetim İzleri Yok:** `SmtpEmailSender.cs:106,144,149,175,180,206,211,246` `ILogger` yerine `Console.WriteLine`/`Console.Error.WriteLine` kullanıyor; `AdminController`, `TeacherController`, `TeacherAccountController` ve `StudentJoinController` içinde hiç `ILogger` yok.
- **[P1]** **Merkezi Hata ve API Model Doğrulama Katmanı Yok:** `/api/student/state` ve `/api/telemetry/event` (`StudentJoinController.cs:83-129`) için merkezi `IExceptionHandler` / `ProblemDetails` veya `DataAnnotations` doğrulaması bulunmuyor.

#### 🔧 Geliştirilmesi Gerekenler (Improvement)
- **[P1]** **`TeacherController.Dashboard()` N+1 Sorgu Deseni (`TeacherController.cs:236-240`):** Her sınıf için `BuildClassroomReport` çağrılıyor ve her çağrı 4 ayrı SQLite sorgusu atıyor (`ClassroomAnalyticsService.cs:32-37`), toplam `1 + 4N` sorgu. Toplu özet sorgusuyla 1–2 sorguya indirilmeli.
- **[P1]** **`SmtpEmailSender` Statik `HttpClient` ve Singleton DI Yaşam Döngüleri:** `SmtpEmailSender.cs:12` `PooledConnectionLifetime` ayarlanmamış `static readonly HttpClient` kullanıyor (`IHttpClientFactory` kullanılmalı). `Program.cs:42-59`'da tüm servislerin `AddSingleton` olması ileride `Scoped` veri erişimine geçişte captive-dependency riski yaratır.
- **[P1]** **Analitik & Excel Bellek Ölçeklenebilirliği:** `ResearchAnalyticsService.BuildResearchDashboard()` (`L34-115`) her `/Admin/Panel` ve `/Admin/ExportExcel` isteğinde tüm tabloları sıfırdan hesaplıyor; `ExcelExportService.ExportResearchWorkbook()` (`L23-38`) 5 sayfa XML'ini tamamen bellekte (`StringBuilder` + `MemoryStream`) kuruyor (streaming `XmlWriter` tercih edilmeli).
- **[P2]** **`OnValidatePrincipal` Her Yetkili İstekte DB Sorgusu (`Program.cs:81-102`):** Her authenticated istekte `_authService.GetById(teacherId)` ile SQLite okunuyor; `SecurityStamp` için kısa süreli (ör. 30 sn) `IMemoryCache` kullanılmalı.
- **[P2]** **Sınıf Boyutu & DRY İhlali (`GEMINI.md` Madde 2–3):** `TeacherAuthService.cs` (514 satır) ve `TeacherController.cs` (481 satır) 500 satır eşiğinde; `SignInTeacherAsync` (`TeacherController.cs:466`), `SignInAdminAsync` (`AdminController.cs:119`) ve `RefreshSignInAsync` (`TeacherAccountController.cs:232`) aynı cookie claim oluşturma kodunu 3 kez tekrarlıyor (`ICookieSignInHelper` çıkarılmalı).

#### 💡 Yeni Fikirler (Ideas)
- **[P2]** **`HybridCache` / `IMemoryCache` ile Analitik & Canlı Radar Önbelleği:** `/Admin/Panel` ve `/Ogretmen/Sinif/{id}/Live` çıktıları 15–30 sn önbelleklenip telemetri yazımında geçersiz kılınabilir.
- **[P3]** **`System.Threading.Channels` + `BackgroundService` Kuyruğu:** E-posta gönderimi ve sınıf içi yoğun telemetri olayları asenkron kuyrukta toplu (`batch transaction`) işlenerek HTTP yanıt süreleri ve SQLite kilit çekişmesi azaltılabilir.

---

### 3.2. Veritabanı (SQLite & Veri Katmanı) — **5.5 / 10**

#### ✅ Güçlü Yönler
- **Güvenli SQL & WAL Konfigürasyonu:** Tüm repository sorguları parametreli (`$id`, `$email`, `$sid`); `PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;` ve `PRAGMA journal_mode = WAL;` aktif (`src/ProjectA.Data/Sqlite/SqliteConnectionFactory.cs:32,46`).
- **Atomik Telemetri Upsert & Kaskad Silme:** `INSERT ... ON CONFLICT(StudentId, TaskId) DO UPDATE` (`SqliteStudentProgressRepository.cs:86-100`) yarış durumlarını önlüyor; `ON DELETE CASCADE` (`SqliteConnectionFactory.cs:84,99,117`) KVKK silme bütünlüğünü sağlıyor.

#### ❌ Hatalı / Riskli Noktalar (Bug)
- **[P0]** **Render Free Plan Ephemeral Disk Veri Kaybı (`render.yaml:5,12-15`, `Dockerfile:17-18`):** `plan: free` üzerinde kalıcı disk (`disk:`) yok. Her deploy, restart veya 15 dakikalık uyku sonrası `/app/App_Data/puskul.db` ve `/app/App_Data/keys` kalıcı olarak silinir.

#### ⚠️ Eksikler (Missing)
- **[P0]** **Yedekleme ve Felaket Kurtarma (Backup/DR) Stratejisi Yok (`SqliteConnectionFactory.cs:46-47`):** SQLite online backup (`BackupDatabase` / `VACUUM INTO`), şifreli offsite saklama veya periyodik geri yükleme testi bulunmuyor.
- **[P1]** **Analitik & Sıralama İndeksleri Eksik (`SqliteConnectionFactory.cs:90-120`):** `Students(ClassroomId, LastActiveAtUtc DESC)`, `Students(GradeSection)`, `Students(FieldArea)` ve `StudentTaskStats(TaskId)` indeksleri yok; `ResearchAnalyticsService.BuildResearchDashboard()` (`L38-39`) tüm tabloları tam tarayarak (`GetAll()`) belleğe alıyor.
- **[P2]** **Çoklu Yazma İşlemlerinde Transaction Bütünlüğü Yok:** `StudentSessionService.RecordTelemetry` (`L220-231`) ve `TeacherAuthService.VerifyEmail` (`L212-213`) ilişkili iki yazmayı tek `SqliteTransaction` yerine ayrı bağlantılarda yapıyor; ara hata durumunda kısmi güncelleme kalabilir.

#### 🔧 Geliştirilmesi Gerekenler (Improvement)
- **[P2]** **Versiyonlu Şema Migration Altyapısı (`SqliteConnectionFactory.cs:129-217`):** Manuel `PRAGMA table_info` + `ALTER TABLE` listesi yerine `SchemaVersions` tablosu veya DbUp/FluentMigrator ile kontrollü versiyonlama yapılmalı.

#### 💡 Yeni Fikirler (Ideas)
- **[P2]** **Yönetilen PostgreSQL (`NpgsqlDataSource` + Dapper) veya SQLite + Litestream (S3/R2) Replikasyonu:** Mevcut `I*Repository` soyutlamaları sayesinde Render'da veri kaybını ve yazma kilidini kökten çözmek için PostgreSQL'e geçiş ya da Litestream ile sürekli WAL replikasyonu uygulanabilir.

---

### 3.3. Frontend, UI/UX, Erişilebilirlik (a11y) ve PWA — **7.2 / 10**

#### ✅ Güçlü Yönler
- **Temiz İstemci Mimarisi ve Sıfır Harici CDN:** Tüm JS/CSS/font/SVG varlıkları yerelden sunuluyor; `PythonAstRunner` `eval()`/`new Function()` kullanmadan satır-satır güvenli yorumlama yapıyor.
- **Kapsamlı PWA Temeli:** `manifest.json`, `sw.js` (37/37 precache dosyası diskte mevcut) ve `offline.html` hazır.

#### ❌ Hatalı / Riskli Noktalar (Bug)
- **[P0]** **Service Worker `/admin` Önbellek Sızıntısı & Eksik Precache (`src/ProjectA.Web/wwwroot/sw.js:4,78-95`):** `NO_CACHE_PREFIXES` listesi yalnızca `['/health', '/ogretmen', '/katil', '/api/']` içeriyor; `'/admin'` eksik! Hassas öğrenci ve araştırma verisi barındıran `/Admin/Panel` ve `/Admin/Ogrenci/...` sayfaları `navigate` handler'ı ile istemci önbelleğine yazılabiliyor. Ayrıca aktif kullanılan `/img/firca-fikir.svg` (287 KB) `sw.js` precache listesinde eksik.
- **[P0/P1]** **Görev 1 `PuskulGuide` Çalışma Zamanı Demo Hatası (`python-puskul-guide.js:8-44,247-287`, `python-academy-controller.js:349-356`):** Rehber hâlâ eski `fill` modunu hedefliyor (`#pyTokenBankArea` gizli, `s1` slotu yok); `"🎬 Püskül Çözsün!"` butonuna basıldığında çağrılan `runProgram({ isDemo: true })`, `python-academy-controller.js:349-356` içindeki `if (!pred)` kontrolü `isDemo`'yu muaf tutmadığı için anında hata vererek iptal oluyor.
- **[P1]** **Aşama Geçişinde Yarış Durumu (`src/ProjectA.Web/wwwroot/js/python-academy/python-academy-controller.js:431`):** `stage_won` geçişindeki `setTimeout(resolve, 1250)` iptal edilmiyor; kullanıcı geçiş sırasında Durdur'a basarsa veya sayfadan ayrılırsa `stageIndex++` ve `loadLevel()` yarış durumuna girebiliyor.
- **[P1]** **Gereksiz ~6,5 MB Bootstrap Paket Şişkinliği (`src/ProjectA.Web/wwwroot/lib/bootstrap/dist/`):** Yalnızca `bootstrap.min.css` (227 KB) ve `bootstrap.bundle.min.js` kullanılmasına rağmen `.map`, `.rtl`, `bootstrap-grid/reboot/utilities` ve küçültülmemiş dosyalar (~6,5 MB) yayınlanıyor.
- **[P2]** **Olay Dinleyici Sızıntısı (`python-academy-controller.js:220-226,505-508`, `adventure-path.js:52-71,259-320`):** `document`/`window` olay dinleyicileri (`keydown`, `resize`, `pointermove`, `pointerup`, `blur`, `puskul:student-state-synced`) anonim fonksiyonlarla bağlanıyor ve `destroy()` içinde temizlenmiyor (`AdventurePathUI`'da `destroy()` yok).
- **[P2]** **Ölü `<canvas id="pyGridCanvas">` Elemanı (`Views/Academy/Task.cshtml:96`, `python-academy-controller.js:57,110`):** `GridWorldEngine` kaldırıldığı hâlde `480×480` canvas DOM'da üretilip JS ile `d-none` gizleniyor.
- **[P2]** **Ses Motoru Hataları (`wwwroot/js/audio-engine.js:94,123`):** `playNote(..., type)` parametresi yoksayılıp `osc.type = 'sine'` sabitlenmiş; `muted` tercihi `localStorage`'a yazılmadığı için sayfa geçişlerinde sıfırlanıyor.
- **[P2]** **Eksik `<h1>` Başlık Hiyerarşisi (`Views/Academy/Task.cshtml:83`):** Sayfa doğrudan `<h2 class="py-stage-title">` ile başlıyor (WCAG 1.3.1 ihlali).

#### ⚠️ Eksikler (Missing)
- **[P1]** **Global İstemci Hata Sınırı Yok (`python-academy-controller.js:27-30`):** `window.onerror` / `unhandledrejection` yakalayıcısı ve kullanıcı dostu kurtarma bileşeni yok; başlatma hatasında yalnızca `console.warn` yazılıp boş sahne kalıyor.
- **[P1]** **Modal Odak Tuzağı (Focus Trap) & `Escape` Desteği Yok (`Views/Academy/Task.cshtml:113-154`, `python-academy-controller.js:501-502`, `Views/Academy/Index.cshtml:157-167`):** `#celebrationModal` ve `#chapterCheerModal` açıldığında odak modal içine taşınmıyor.
- **[P1]** **"İçeriğe Geç" (Skip Link) Eksik (`Views/Shared/_Layout.cshtml:38-85`):** Klavye kullanıcıları için ana içeriğe atlama bağlantısı yok.
- **[P2]** **PWA Kontrollü Güncelleme Akışı Yok (`wwwroot/js/pwa-manager.js:19-27`):** `updatefound` / `controllerchange` dinleyicisi ve yeni sürüm yenileme bildirimi yok (`sw.js:51` doğrudan `skipWaiting()` yapıyor).

#### 🔧 Geliştirilmesi Gerekenler (Improvement)
- **[P2]** **Dokunma Hedefleri ve Mobil Çekmece Erişilebilirliği:** `wwwroot/css/python-academy.css:941-943` (`.py-parsons-btn`: `32×32px`) ve `wwwroot/css/site.css:976-978` (mobilde `.task-header-btn`: `38×38px`) 44×44px çocuk/mobil ergonomi eşiğinin altında. `Views/Academy/Task.cshtml:56-79`'da `#pyEditorDrawer` açıkken arka plan sahnesi `inert`/`aria-hidden` ile kapatılmıyor.
- **[P2]** **SVG Boyutları, Script Sayısı ve SW Önbellek Stratejisi:** 4 aktif SVG toplam **958 KB** (`firca.svg` 289 KB, `firca-sasirma.svg` 288 KB, `firca-fikir.svg` 281 KB, `firca-yuz.svg` 100 KB — SVGO ile %70+ küçültülebilir). `Views/Academy/Task.cshtml:157-165` + `_Layout.cshtml:97-102` görev başına 15 ayrı küçültülmemiş JS dosyası yüklüyor ve `sw.js:97-110` hash'li `.js`/`.css` dosyalarını `cache-first`/`stale-while-revalidate` yerine `network-first` çekiyor.
- **[P2]** **Mega CSS Dosyaları (`GEMINI.md` Madde 2):** `wwwroot/css/python-academy.css` (1.257 satır) ve `wwwroot/css/site.css` (1.056 satır) modüler parçalara bölünmeli.
- **[P2]** **Eski `ProgressManager` ve Inline Stil Temizliği:** `wwwroot/js/progress-manager.js:150-156` ve `adventure-path.js:538-540,591-608` eski 4 bölüm / 38 görev kalıntılarını taşıyor; `wwwroot/js/student-telemetry.js:46-91` `renderClassroomBanner()` içinde inline `style.cssText` kullanıyor (CSS sınıflarına taşınmalı).

#### 💡 Yeni Fikirler (Ideas)
- **[P3]** **Klavye Kısayolları & Yüksek Kontrast / Renk Körü Modu:** Görev ekranında `Ctrl+Enter` (Çalıştır), `Ctrl+Z` (Geri Al) ve renk körü dostu yüksek kontrast palet seçeneği.
- **[P3]** **Hızlı Görev Geçişi:** `sw.js` `cache-first` + `WebAssembly.compileStreaming` veya istemci içi görev değişimiyle Görev 1→10 geçiş süresini `<100ms`'ye indirmek.

---

### 3.4. Oyun Motoru (LÖVE2D / Lua & WebAssembly) — **6.5 / 10**

#### ✅ Güçlü Yönler
- **Koordinatsız Saf Lua Motoru & Otomatik SVG Fallback:** `game/love/src/` (`path_fork_state.lua`, `path_fork_renderer.lua`, `particle_system.lua`, `bridge.lua`) temiz SRP ayrımıyla yazılmış; WebGL/WASM desteklenmeyen cihazlarda `PathForkEngine` SVG sahnesine sorunsuz düşüyor.
- **Güvenli `postMessage` Köprüsü:** `love-stage-bridge.js:100-113` ve `wwwroot/love/stage.html:66,86-89` karşılıklı `ev.origin === window.location.origin` ve `source` etiketi (`puskul-web` / `puskul-love`) doğruluyor (`'*'` yok).

#### ❌ Hatalı / Riskli Noktalar (Bug)
- **[P1]** **`stage.html` Inline JS ve Viewport Kısıtlaması (`src/ProjectA.Web/wwwroot/love/stage.html:5,52,55-162,164`):** `maximum-scale=1` yakınlaştırmayı engelliyor (WCAG 1.4.4 ihlali); ayrıca 107 satırlık inline `<script>`, `oncontextmenu` ve `onload="window.applicationLoad()"` `GEMINI.md` sıfır inline JS kuralına ve sıkı CSP'ye aykırı (`stage-boot.js`'ye alınmalı).
- **[P1]** **LÖVE2D Iframe Yükleme Zaman Aşımı (Timeout) Yok (`src/ProjectA.Web/wwwroot/js/python-academy/love-stage-bridge.js:60-87`):** WASM sessizce takılırsa iframe temizlenmiyor, fallback'e geçilmiyor ve her etkileşimde boşuna `postMessage` gönderilmeye devam ediliyor.
- **[P1]** **Bayat Lua Testleri A–F Kapı Modunu Hiç Test Etmiyor (`game/love/src/levels_standalone.lua:4-15`, `game/love/src/selftest.lua:27-155`):** `levels_standalone.lua` hâlâ eski yıldız/tek-çatal müfredatını (`stars = {1,2,3}`, 0 adet `doors`) içeriyor; `selftest.lua` içinde `doors` kelimesi 0 kez geçiyor (kapı ayrıştırma, kapı bazlı yönlendirme, `selectPrediction("A".."F")` ve kapı hit-testi %0 kapsamda).

#### ⚠️ Eksikler (Missing)
- **[P2]** **Iframe `sandbox` Niteliği ve `ev.source` Kontrolü Eksik (`love-stage-bridge.js:69-74`, `wwwroot/love/stage.html:86-89`):** `iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin')` ve `stage.html:87`'de `ev.source !== window.parent` kontrolü eklenmeli.

#### 🔧 Geliştirilmesi Gerekenler (Improvement)
- **[P1]** **5,18 MB WASM Zorunlu Precache & Font Boyutu (`wwwroot/love/`, `sw.js:25-29`):** `love.wasm` (4,61 MB), `game.data` (361 KB), `love.js` (318 KB) ilk ziyarette zorunlu precache ediliyor (30 öğrencilik sınıfta 150+ MB ani ağ yükü). `game/love/assets/fonts/DejaVuSans-Bold.ttf` (689 KB) Türkçe+Latin subset ile ~35 KB'ye düşürülebilir; `love.wasm` Brotli/Gzip ön-sıkıştırma ve `Cache-Control: immutable` ile sunulmalı.
- **[P2]** **60 Hz MEMFS Dosya Yoklaması (`game/love/src/bridge.lua:94-115`, `game/love/main.lua:62`):** Her karede `/bridge/state.txt` için `io.open` + `read("*a")` çağrılıyor; 50–100 ms throttle ile gereksiz CPU/GC azaltılabilir.
- **[P2]** **`path_fork_renderer.lua` Boyutu (573 satır):** `GEMINI.md` 500 satır eşiğini aşıyor; çizim yardımcıları (`drawCheckeredFlag`, `drawPuskul`, `drawArrowGlyph`) ayrı `sprites.lua` modülüne çıkarılabilir.

#### 💡 Yeni Fikirler (Ideas)
- **[P3]** **Ağ-Duyarlı LÖVE2D Yükleme:** `navigator.connection?.saveData` veya yavaş okul ağlarında 5,18 MB WASM yerine doğrudan SVG sahnesini açan ve isteğe bağlı *"Gelişmiş Sahne"* anahtarı sunan adaptif yükleyici.

---

### 3.5. Güvenlik ve KVKK — **6.5 / 10**

#### ✅ Güçlü Yönler
- **%100 Parametreli SQL & XSS/Open Redirect Temizliği:** Tüm SQLite sorguları `$param` ile parametreli; aktif Razor görünümlerinde `0` `@Html.Raw`, istemci JS'de `0` `eval()`/`new Function()`/`onclick=` mevcut; tüm yönlendirmeler sabit iç rotalara gidiyor.
- **Sınıf Sahipliği (Teacher IDOR) & Oturum İptali:** `SqliteClassroomRepository.cs:89,116,133,144` `WHERE Id = $id AND TeacherId = $teacherId` kısıtını uyguluyor; `Program.cs:81-102` `SecurityStamp` doğrulaması yapıyor.
- **Güvenlik Başlıkları & KVKK Temeli:** `SecurityHeadersMiddleware.cs:31-37` (`nosniff`, `SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `CORP`), `AddServerHeader = false` (`Program.cs:39`), HSTS 365 gün + `Preload` (`Program.cs:146-151`); `Views/Home/Privacy.cshtml` KVKK m.10/m.11 metni ve yerel silme sunuyor.

#### ❌ Hatalı / Riskli Noktalar (Bug)
- **[P0]** **Admin Panelinde Rol/Yetki Ayrımı Yok & 2FA Atlama (`src/ProjectA.Web/Controllers/AdminController.cs:39-53,64-117`):** `AdminController` yalnızca `[Authorize]` kullanıyor (`Roles = "Admin"` yok). `/Ogretmen/Kayit` ile kayıt olan herhangi bir normal öğretmen `/Admin/Panel` ve `/Admin/ExportExcel` üzerinden sistemdeki tüm öğrencileri görebilir, sıfırlayabilir (`/Admin/Ogrenci/{studentId}/Sifirla`) ve silebilir (`/Admin/Ogrenci/{studentId}/Sil`). Ayrıca `POST /Admin/Giris` (`L44`) `BeginLoginAsync` yerine doğrudan `_authService.Authenticate(...)` çağırarak 2FA/OTP'yi tamamen atlıyor.
- **[P0]** **Üretimde Varsayılan Admin Parolası Otomatik Tohumlanıyor & Parola Rotasyonu Körlüğü (`src/ProjectA.Web/Program.cs:168-173`, `TeacherAuthService.cs:437-441`, `StudentSessionService.cs:242-255`, `render.yaml:9-33`):** `ADMIN_PASSWORD` ortam değişkeni yoksa `admin@puskul.local` / `PuskulAdmin123` hesabı `requireLoginCode: false` ile otomatik oluşturuluyor. Ayrıca `EnsureVerifiedTeacher` mevcut kullanıcıda `ADMIN_PASSWORD` değişimini yansıtmıyor ve `EnsureDefaultResearchClassroom` özelleştirilmiş `ADMIN_USERNAME` durumunda `PasswordHash = ""` ile hayalet ikinci öğretmen kaydı oluşturuyor.
- **[P1]** **Global `LoginPath` Yönlendirme Hatası (`src/ProjectA.Web/Program.cs:75`):** `LoginPath = "/Admin/Giris"` tanımlandığı için yetkisiz `/Ogretmen/Panel` istekleri `/Ogretmen/Giris` yerine 2FA'yı atlayan `/Admin/Giris`'e yönlendiriliyor.
- **[P1]** **Öğrenci Oturumu Ele Geçirme / Taklit (`src/ProjectA.Services/Implementations/StudentSessionService.cs:72-80,141-149`):** `/Katil` akışında `FullName + GradeSection` eşleşmesi PIN/parola olmadan doğrudan mevcut öğrencinin imzalı `puskul_student_session` çerezini devralıyor.
- **[P1]** **`X-Forwarded-For` Sahteciliği ile Rate-Limit Atlama (`src/ProjectA.Web/Program.cs:110-139,153-159`):** `KnownIPNetworks.Clear()` ve `KnownProxies.Clear()` yapılmış; `RateLimiter` yalnızca `RemoteIpAddress` ile bölümleme yaptığından sahte `X-Forwarded-For` başlığıyla hız sınırı aşılabiliyor.
- **[P1]** **XLSX Formül Enjeksiyonu Kenar Durumu (`ExcelExportService.cs:273-278`):** `TrimStart()` ve `\t`/`\r`/`\n` kontrolü olmadığı için `" +1+1"` gibi önde boşluklu değerler formül korumasını atlatabiliyor.
- **[P1]** **Üretimde Düz Metin OTP Loglanması (`src/ProjectA.Services/Implementations/SmtpEmailSender.cs:104-108`):** E-posta sağlayıcısı tanımlı değilse 6 haneli OTP kodları ve öğretmen e-postası `Console.WriteLine` ile `stdout`'a düz metin basılıyor ve işlem `true` dönüyor.
- **[P1]** **`AllowedHosts: "*"` ve Host Header Injection (`appsettings.Production.json:17`, `TeacherController.cs:271`):** QR/katılım URL'si doğrudan `Request.Host` üzerinden üretiliyor; üretimde alan adı kısıtlaması veya sabit `PUBLIC_BASE_URL` yok.

#### ⚠️ Eksikler (Missing)
- **[P1]** **6 Haneli OTP / 2FA Kodlarında Hesap Bazlı Kaba Kuvvet Kilidi Yok (`TeacherAuthService.cs:141-166,189-219,326-355,409-435`):** `FailedAttempts` sayacı ve kilitleme (maks. 5 hatalı denemede kod iptali) bulunmuyor.
- **[P1]** **Şifresiz DataProtection Anahtarları & Kalıcı Disk Eksikliği (`Program.cs:61-66`, `render.yaml:5,12-15`):** `PersistKeysToFileSystem` anahtarları diskte düz metin (plaintext) tutuyor (`ProtectKeysWithCertificate`/KMS yok).
- **[P2]** **Güvenlik Denetim Günlüğü (Audit Logging) Yok (`AdminController.cs`, `TeacherAccountController.cs`, `TeacherController.cs`):** Başarısız girişler, öğrenci silme, Excel dışa aktarma, şifre sıfırlama ve hesap silme olayları kaydedilmiyor.
- **[P2]** **KVKK Eksikleri (`Views/Home/Privacy.cshtml:27-60`, `SqliteConnectionFactory.cs`):** KVKK m.10/1-a Veri Sorumlusu unvan/iletişim e-postası, veri saklama süresi (retention), Render (Frankfurt/AB) ile Brevo/Resend e-posta aktarımına ilişkin KVKK m.9 yurt dışı aktarım açıklaması ve doğrulanmamış/pasif kayıtlar için otomatik imha mekanizması yok.
- **[P2]** **`npm` Taraması Eksik (`.github/dependabot.yml`, `.github/workflows/security-scan.yml`):** `package.json` için `npm` Dependabot ekosistemi ve CI `npm audit` adımı yok.

#### 🔧 Geliştirilmesi Gerekenler (Improvement)
- **[P1]** **CSP `'unsafe-inline'` Kaldırılmalı (`SecurityHeadersMiddleware.cs:9-10`, `wwwroot/love/stage.html:52,55,164`):** `stage.html` betiği harici `stage-boot.js` dosyasına alınıp `script-src` yalnızca `'self' 'wasm-unsafe-eval'` olarak sıkılaştırılmalı.
- **[P2]** **Çerez `SecurePolicy` Sertleştirmesi (`Program.cs:74`, `StudentJoinController.cs:43`):** Üretimde `CookieSecurePolicy.Always` / `Secure = true` zorunlu kılınmalı.
- **[P2]** **Parola Politikası & PBKDF2 İterasyonu (`TeacherAuthService.cs:14,477`):** Minimum 6 karakter yerine en az 10–12 karakter parola ve `100_000` yerine OWASP 2023+ önerisi olan `600_000` PBKDF2-SHA256 iterasyonu (veya Argon2id) uygulanmalı.
- **[P2]** **Telemetri CSRF Koruması (`StudentJoinController.cs:117-119`):** `POST /api/telemetry/event` üzerindeki `[IgnoreAntiforgeryToken]` kaldırılıp `RequestVerificationToken` başlığı ile doğrulanmalı.
- **[P3]** **`DotEnvLoader` Kapsamı (`DotEnvLoader.cs:39-48`, `Program.cs:27`):** Üst 4 dizinde `.env` araması yalnızca `Development` ortamıyla sınırlandırılmalı.

#### 💡 Yeni Fikirler (Ideas)
- **[P3]** **TOTP (Authenticator App) 2FA Desteği:** SMTP gecikmesine bağlı olmadan öğretmen/admin için çevrimdışı Google/Microsoft Authenticator 2FA.
- **[P3]** **KVKK Pseudo-Anonymization Dışa Aktarımı:** `/Admin/ExportExcel` içinde tek tık *"Anonimleştirilmiş İndir (`OGR-001`)"* seçeneği.
- **[P3]** **`/.well-known/security.txt` & CSP `report-to`:** Üretimde güvenlik bildirim kanalı ve gerçek zamanlı CSP ihlal raporlaması.

---

### 3.6. DevOps, CI/CD, Altyapı ve Gözlemlenebilirlik — **5.5 / 10**

#### ✅ Güçlü Yönler
- **Konteyner ve Otomasyon Temeli:** Çok aşamalı non-root `Dockerfile`, `global.json`, `/health/live` & `/health/ready`, Production JSON konsol loglama ve GitHub Actions (`ci.yml`, `codeql.yml`, `security-scan.yml`, `dependabot.yml`) kurulmuş.

#### ❌ Hatalı / Riskli Noktalar (Bug)
- **[P0]** **Render Free Plan Ephemeral Disk Veri Kaybı (`render.yaml:5,12-15`):** Kalıcı disk olmadan SQLite ve DataProtection anahtarları her yeniden başlatmada siliniyor.
- **[P0]** **Üretimde Varsayılan Admin Parolası (`Program.cs:168-173`, `render.yaml:9-33`, `.env.example:1-11`):** Admin kimlik bilgileri `render.yaml` ve `.env.example`'da tanımlı değil.
- **[P1]** **`.dockerignore` Eksik Dışlamaları (`.dockerignore:1-18`, `Dockerfile:9`):** `node_modules/`, `game/`, `docs/`, `tests/`, `scripts/` dışlanmadığından `COPY . .` build context'ini büyütüyor ve katman önbelleğini bozuyor.
- **[P1]** **Ortam Değişkeni Uyumsuzluğu (`render.yaml:16-33` vs `.env.example:1-11`):** `RESEND_API_KEY` ve `SMTP_SSL` `render.yaml`'da yok; `PUSKUL_DB_PATH`, `PUSKUL_KEYS_PATH`, `ADMIN_USERNAME`, `ADMIN_PASSWORD` `.env.example`'da yok.
- **[P1]** **Trivy Taramaları Kırıcı Değil (`.github/workflows/security-scan.yml:77,96`):** Hem `trivy-fs` hem `trivy-image` adımlarında `exit-code: '0'` kullanılıyor; CRITICAL/HIGH zafiyetlerde bile CI yeşil geçiyor.
- **[P1]** **Düz Metin Konsol Logları JSON Formatını Bozuyor (`SmtpEmailSender.cs:104-108`):** `appsettings.Production.json:7-15` JSON konsol log formatını bozuyor ve PII/OTP sızdırıyor.
- **[P2]** **CI NuGet Audit Kapısı Boşta (`.github/workflows/ci.yml:38`):** `dotnet list ... --vulnerable` zafiyet bulsa da `exit 0` dönüyor (`security-scan.yml:53`'teki kırıcı kontrol `ci.yml`'de yok).

#### ⚠️ Eksikler (Missing)
- **[P0]** **SQLite Backup & DR Otomasyonu Yok (`SqliteConnectionFactory.cs:46-47`):** Periyodik yedekleme ve geri yükleme tatbikatı bulunmuyor.
- **[P1]** **CI'da Node.js ve Lua/LÖVE2D Testleri Eksik (`.github/workflows/ci.yml:13-49`, `package.json:6-9`):** `npm run test:python` (21 test), `npm run build:love` drift-check ve `lovec game/love --selftest` (8 test) CI'da çalışmıyor.
- **[P1]** **`Dockerfile` `HEALTHCHECK` ve Yanıt Sıkıştırma Yok (`Dockerfile:12-22`, `Program.cs:190-203`):** Konteyner `HEALTHCHECK` yönergesi, `AddResponseCompression` ve statik varlık `Cache-Control` başlıkları yok (`UseStaticFiles` `MapStaticAssets` öncesinde olduğu için 4,61 MB `love.wasm` ön-sıkıştırmasız gidiyor).
- **[P1]** **Uygulama İçi Loglama, Metrik, APM ve Alarm Eksik:** `src/` genelinde `ILogger` yalnızca `HomeController.cs:34`'te var; OpenTelemetry/Prometheus `/metrics`, Sentry ve uptime alarmı yok.
- **[P2]** **Dependabot `npm` Ekosistemi Eksik (`.github/dependabot.yml:1-31`):** Yalnızca `nuget`, `docker`, `github-actions` izleniyor.

#### 🔧 Geliştirilmesi Gerekenler (Improvement)
- **[P2]** **Docker İmaj Sabitleme ve Proje Temizliği (`Dockerfile:1,3,12`, `ProjectA.Web.csproj:18-21`):** Hareketli `:10.0` yerine `@sha256` digest veya `aspnet:10.0-noble-chiseled` kullanılmalı; `global.json` restore öncesi kopyalanmalı; `ProjectA.Web.csproj:18-21`'deki silinmiş `jquery*` için ölü `<Content Remove>` satırları temizlenmeli.
- **[P2]** **CI Optimizasyonu & Supply-Chain Sabitleme (`ci.yml:24-26`, `security-scan.yml`):** `setup-dotnet` `cache: true`, `packages.lock.json`, `concurrency` grubu ve üçüncü parti action'ların commit SHA'ya sabitlenmesi sağlanmalı.
- **[P2]** **`SqliteHealthCheck` Asenkronluk (`HealthChecks/SqliteHealthCheck.cs:15-34`):** Senkron `ExecuteScalar()` yerine `ExecuteScalarAsync(cancellationToken)` kullanılmalı, her probe'da `EnsureDatabaseInitialized()` çağrılmamalı, DataProtection anahtar dizini yazılabilirliği kontrol edilmeli ve `HostOptions.ShutdownTimeout` ayarlanmalı.

#### 💡 Yeni Fikirler (Ideas)
- **[P3]** **CI Container Smoke Test + Çoklu Dil Kalite Matrisi:** `ci.yml`'de `docker build` + `/health/ready` HTTP 200 smoke testi + Node/LÖVE2D selftest tek boru hattında birleştirilmeli.
- **[P3]** **WASM İçerik Hash'li Sürümleme & Ön-Sıkıştırma:** `scripts/build-love.mjs` içinde `love.wasm` için `.br`/`.gz` üretimi ile okul ağlarında yükleme süresi %65+ düşürülebilir.

---

### 3.7. Test, QA ve Kod Kalitesi — **5.5 / 10**

#### ✅ Güçlü Yönler
- **312 Canlı Doğrulama Yeşil Geçiyor:** `.NET --test` (283/283), `tests/verify-python-questions.mjs` (21/21) ve `lovec.exe game/love --selftest` (8/8).
- **Gerçek SQLite Üzerinde Davranışsal LMS Testleri (`src/ProjectA.Web/Tests/LmsTests.cs:18-283`):** Geçici SQLite üzerinde öğretmen kayıt/doğrulama, 2FA, `SecurityStamp`, IDOR izolasyonu, XSS beyaz listesi, CSV formül koruması, KVKK silme ve 3 yönlü araştırma analitiği test ediliyor.
- **Gerçek JS AST Yürütme & Negatif Guardrail Testleri (`tests/verify-python-questions.mjs:125-312,345-456`):** Tüm 10 görev ve yasaklı sözdizimi (`and`, `or`, `=`, `x_git`, boş `elif`/`else`) gerçek çalıştırma + `vm` DOM regresyonuyla doğrulanıyor.

#### ❌ Hatalı / Riskli Noktalar (Bug)
- **[P1]** **Görev 4–10 Kapı (A–F) Yanlış Dal Kontrolü Sessizce Atlanıyor (`tests/verify-python-questions.mjs:254`):** Döngü yalnızca `st.variant.branches` dizisini tarıyor; Görev 4–10'daki tüm `doorStage()` aşamalarında (`levels-ch1.js:41-51`) `branches: []` ve `doors: [...]` tanımlı olduğu için bu kontrol Görev 4–10'da **0 kez** çalışıyor.
- **[P1]** **`game/love/src/levels_standalone.lua:4-15` ve `selftest.lua:27-155` Bayat:** Yeni A–F kapı müfredatı (`doors`) Lua selftest paketinde %0 kapsama sahip.
- **[P2]** **`LoveStageBridge.serializeBridgeState` Testi `doors` Alanını Doğrulamıyor (`tests/verify-python-questions.mjs:474-509`):** Yalnızca eski `branches` + `stars` yükü test ediliyor.
- **[P2]** **Test İzolasyonu Yok (`UnitTests.cs:25-39`, `LmsTests.cs:16-311`):** `Assert` fonksiyonunda `try/catch` sarmalayıcısı olmadığından beklenmeyen ilk istisna kalan tüm testleri çalıştırmadan süreci sonlandırıyor.

#### ⚠️ Eksikler (Missing)
- **[P0]** **CI'da Node.js (21) ve LÖVE2D (8) Testleri Çalıştırılmıyor (`.github/workflows/ci.yml:34-36`).**
- **[P0]** **HTTP / `WebApplicationFactory<Program>` Entegrasyon Testleri %0:** 6 controller'dan 4'ü (`AdminController`, `StudentJoinController`, `TeacherAccountController`, `TeacherController`) ile `CookieAuth`/`SecurityStamp`, `RateLimiter` (429), gerçek HTTP güvenlik başlıkları (şu an `UnitTests.cs:230` yalnızca `File.ReadAllText` yapıyor!), WASM/DATA MIME türleri ve `/health/*` HTTP üzerinden hiç test edilmiyor.
- **[P1]** **Gerçek Tarayıcı E2E (`Playwright`) ve Mobil / PWA Offline Testleri %0:** `/Katil → /Akademi → Görev 1–10 (WASM + SVG fallback) → /Admin/Panel` akışı, 390×844 mobil viewport ve `offline.html` test edilmiyor.
- **[P1]** **SQLite Eşzamanlılık / Sınıf Yük Testi %0:** 30–60 eşzamanlı öğrenci girişi ve telemetri yazımı stres testine tabi tutulmamış.
- **[P1]** **14 İstemci JS Modülünde %0 Birim Testi:** `progress-manager.js`, `audio-engine.js`, `adventure-path.js`, `pwa-manager.js`, `sw.js`, `qr-generator.js`, `student-telemetry.js`, `teacher-live.js`, `teacher-actions.js`, `student-join.js`, `python-code-glossary.js`, `python-puskul-guide.js`, `python-parsons-editor.js`, `python-slot-editor.js`.
- **[P2]** **`ExcelExportService` İçerik ve `SmtpEmailSender` Testi Eksik (`LmsTests.cs:30,282-283`):** `.xlsx` yalnızca `Length > 500` ve `PK` başlığıyla kontrol ediliyor; 5 sayfa içeriği ve formül enjeksiyon koruması doğrulanmıyor. `SmtpEmailSender.cs` (216 satır) hiç test edilmiyor.

#### 🔧 Geliştirilmesi Gerekenler (Improvement)
- **[P1]** **xUnit Test Projelerine Geçiş (`Program.cs:21-25`, `UnitTests.cs`, `LmsTests.cs`):** Test sınıfları üretim `ProjectA.Web.dll`'inden çıkarılıp `tests/ProjectA.UnitTests` ve `tests/ProjectA.IntegrationTests` (xUnit + `WebApplicationFactory` + `coverlet.collector`) projelerine taşınmalı.
- **[P2]** **Monolitik `LmsTests.Run` (332 satır) ve Ölü Test Dalları:** 9 alt sistem tek zincirde koşuyor; `LmsTests.cs:150` artık kullanılmayan `hint` olayını, `verify-python-questions.mjs:223-237` ise kullanılmayan `fill`/`debug`/`parsons` dallarını tutuyor; ~66 adet `File.Exists`/`string.Contains` statik kontrolü gerçek davranışsal testlerle değiştirilmeli.
- **[P2]** **`GEMINI.md` 500 Satır Sınırı (10 Dosya):** 500 satırı aşan kesin dosya envanteri: `wwwroot/css/python-academy.css` (1.257), `wwwroot/css/site.css` (1.056), `wwwroot/css/adventure-path.css` (1.025), `wwwroot/js/adventure-path.js` (640), `wwwroot/js/python-academy/python-slot-editor.js` (586), `game/love/src/path_fork_renderer.lua` (573), `tests/verify-python-questions.mjs` (523), `wwwroot/js/python-academy/python-academy-controller.js` (521), `src/ProjectA.Services/Implementations/TeacherAuthService.cs` (514), `wwwroot/js/python-academy/path-fork-engine.js` (508). Bu dosyalar modülerleştirilmelidir.

#### 💡 Yeni Fikirler (Ideas)
- **[P2]** **Tek Komutlu Birleşik Kalite ve WASM Drift-Check Kapısı:** Lua değiştiğinde `wwwroot/love/game.data`'nın güncel olduğunu doğrulayan CI kontrolü + Vitest + Playwright.
- **[P3]** **Görsel Regresyon + `@axe-core/playwright` + `k6` Sınıf Yük Simülasyonu:** A–F kapı ekran görüntüsü regresyonu, WCAG AA/48px dokunma denetimi ve 50 öğrencilik tekrarlanabilir stres testi.

---

### 3.8. Ürün, Pedagoji, Analitik, SEO ve Büyüme — **6.5 / 10**

*(Alt Skorlar: Pedagoji & Müfredat **7.0 / 10**, Öğrenci/Admin UX & Analitik **7.5 / 10**, SEO/Dokümantasyon & Büyüme **4.5 / 10**)*

#### ✅ Güçlü Yönler
- **Sarmal Kod Okuma Müfredatı & Transfer Sınavı (`levels-ch1.js:53-385`, `docs/ORNEK_SORULAR.md:1-117`):** 10 görev × 3 aşama = 30 soru; `if/else` → karşılaştırmalar → `if/elif/else` → iç içe `if` → `for` + A–F kapıları → `for + if/elif` merdiveni; Görev 9–10'da `glossaryLockedOff: true` (`levels-ch1.js:313,351`) ile geçerli transfer ölçümü.
- **Düşük Sürtünmeli ve KVKK Dostu Katılım (`Views/StudentJoin/Index.cshtml:56-98`):** Ad Soyad isteğe bağlı, e-posta/TCKN yok; 5–8. sınıf + BİLSEM alanları tek ekranda.
- **3 Yönlü Kıyaslama & 5 Sayfalı Bilimsel Excel (`ResearchAnalyticsService.cs:34-259`, `ExcelExportService.cs:12-150`, `Views/Admin/Dashboard.cshtml:34-289`):** Öğrenciyi sınıf ortalaması, BİLSEM alan ortalaması ve tüm grupla kıyaslıyor; SPSS/R/Jamovi araştırmaları için çok değerli.

#### ❌ Hatalı / Riskli Noktalar (Bug)
- **[P0]** **Görev 1 İlk Açılış Rehberi (`PuskulGuide`) Kırık (`levels-ch1.js:55-79`, `python-academy-controller.js:146-147`, `python-puskul-guide.js:20-42,257-279`):** Eski `fill` modunda kalmış; gizli `#pyTokenBankArea`'yı vurgulamaya çalışıyor, `demoPlacements` boş bankada eşleşmiyor ve `runProgram({ isDemo: true })` (s. 279) *\"Önce Püskül'ün gideceği yolu seç!\"* hatasıyla kırılıyor.
- **[P0]** **`hint` Telemetrisi Hiç Gönderilmiyor (`python-academy-controller.js:184-195,461-475` vs `ResearchAnalyticsService.cs:64,131,213`, `ExcelExportService.cs:52,79,108,130`):** `💬 Anlam` sözlüğü tıklaması sunucuya bildirilmediği için araştırma analitiğinde ve Excel'de `İpucu` sütunu daima `0`.
- **[P1]** **Aşama Bazlı (`stage_won`) Telemetri Kayboluyor ve Süre Sapıyor (`python-academy-controller.js:414-454`):** `stage_won` durumunda telemetri gönderilmeden `return` ediliyor ve `this.startedAt` sıfırlanmıyor; öğrenci 3. aşamada çıkarsa sunucuda 0 ilerleme görünür ve 30 sorunun aşama bazlı zorluk/süre analizi yapılamaz.
- **[P1]** **Dokümantasyon ve Ana Sayfa Metinleri Mevcut Ürünle Çelişiyor (`README.md:7`, `_Layout.cshtml:20`, `Views/Home/Index.cshtml:3,31` vs `levels-ch1.js:55-384`):** Ana sayfa ve README hâlâ *"sürükle-bırak / fill / parsons / debug / 7–14 yaş"* ifadelerini taşırken mevcut 10 görevin tamamı 5–8. sınıf `predict` (seçenek işaretleme) formatında.
- **[P1]** **`Teacher/Dashboard.cshtml` Eski 3-Bölümlü Kilit Seçenekleri (`Views/Teacher/Dashboard.cshtml:44-48` vs `InMemoryPythonTaskRepository.cs:15-44`):** Tüm 10 görev `ChapterId = 1` olduğundan öğretmen `maxUnlockedChapter = 1` seçse bile tüm görevler açık kalıyor.

#### ⚠️ Eksikler (Missing)
- **[P1]** **SEO ve Sosyal Paylaşım Altyapısı Yok (`wwwroot/robots.txt`, `sitemap.xml`, `Views/Shared/_Layout.cshtml:17-34`):** `robots.txt`, `sitemap.xml`, `rel="canonical"`, OpenGraph (`og:*`), `twitter:card`, `EducationalApplication` JSON-LD ve sayfa bazlı dinamik `<meta name="description">` yok.
- **[P1]** **Görev Bazlı Pedagojik İpucu Metinleri Boş (`InMemoryPythonTaskRepository.cs:17-44`):** 10 görevin tamamında `hint` parametresi `""`.
- **[P2]** **İstatistiksel Dağılım (SD / Medyan) ve Öğrenme–Transfer Alt Skor Ayrımı Yok (`ResearchAnalyticsService.cs:276-293`):** Yalnızca aritmetik ortalama var; Standart Sapma (SD), Medyan/IQR ve `Öğrenme (1–8)` vs `Transfer (9–10)` alt skorları yok.
- **[P2]** **Admin Panelinde Arama, Grup Filtresi ve Anonim Export Yok (`Views/Admin/Dashboard.cshtml:16-22,203-289`, `ExcelExportService.cs:60,142`).**
- **[P2]** **İkili Panel Rol Mimarisi Navigasyonda Tanımsız (`Views/Shared/_Layout.cshtml:51-64`):** Üst menüde yalnızca `/Admin/Panel` var; `/Ogretmen` akışı erişilebilir değil.

#### 🔧 Geliştirilmesi Gerekenler (Improvement)
- **[P1]** **Tanılayıcı (Diagnostic) Hata Geri Bildirimi (`python-academy-controller.js:15`):** `wrongPrediction` mesajı öğrencinin `for` adım sayısında mı yoksa `if/elif` yön kararında mı yanıldığını açıklamıyor.
- **[P1]** **Tek Mod (`predict`) Tavan Etkisi ve Kademeli Sözlük Desteği (`levels-ch1.js:55-384`):** BİLSEM üst düzey öğrencilerde tavan etkisi (ceiling effect) riski var; ayrıca Görev 1–8'de `defaultGlossary: false` yerine Görev 1–4 `true` (varsayılan açık), Görev 5–8 `false` (isteğe bağlı), Görev 9–10 kilitli kapalı (scaffolding fading) pedagojik olarak çok daha etkili olur.
- **[P2]** **Serbest Metin Sınıf/Alan Normalizasyonu (`Views/StudentJoin/Index.cshtml:73-94`, `ResearchAnalyticsService.cs:93-101`):** `"4.sınıf"` / `"4. Sınıf"` gibi farklı yazımlar grupları parçalıyor.
- **[P2]** **Final Tamamlama Deneyimi (`Views/Academy/Task.cshtml:143-151`, `python-academy-controller.js:494-502`):** Görev 10 bitiminde öğrenciye 10 görevlik kişisel özet karnesi veya sertifika gösterilmiyor.

#### 💡 Yeni Fikirler (v2 Yol Haritası — Ideas)
- **[P2]** **PRIMM Sarmal Döngüsü & Bölüm 2 (BİLSEM İleri Seviye):** Kod tabanında hazır bulunan `PythonSlotEditor` (`fill`), `PythonParsonsEditor` (`parsons`) ve `debug` modlarını aktive ederek *"Tahmin Et → Tamamla → Sırala → Hata Avla"* döngüsüne geçilmesi; Bölüm 2'de `i` döngü değişkeni, `and/or/not` ve sayaç eklenmesi.
- **[P2]** **Worked-Example Trace Geri Bildirimi:** Aynı aşamada 2 kez yanlış tahmin yapıldığında Püskül'ün satır-satır koşul sonucunu (`5 > 2 → Doğru`, `Adım 1 → Adım 2`) sesli/görsel özetlemesi.
- **[P3]** **Araştırma Paketi (Pre-Test / Post-Test + SPSS/Jamovi):** Tek tık anonimleştirilmiş `.xlsx`/`.csv`, Öğrenme vs Transfer korelasyonu, Medyan/SD ve Cohen's d etki büyüklüğü özet sayfası.
- **[P3]** **Öğrenci Tamamlama Sertifikası:** Mevcut `Views/Teacher/Certificate.cshtml` şablonunun Görev 10 final ekranına bağlanması.

---

## 4. Önceliklendirilmiş Eylem Planı (Yol Haritası)

| Öncelik | Görev | İlgili Dosyalar | Alan | Beklenen Etki |
|---|---|---|---|---|
| **P0 (Acil)** | `AdminController`'a `[Authorize(Roles = "Admin")]` ve 2FA/OTP zorunluluğu ekle | `AdminController.cs`, `TeacherAuthService.cs`, `Teacher.cs` | Güvenlik | Normal öğretmenlerin tüm öğrenci verilerine yetkisiz erişimini ve 2FA atlamayı kapatır. |
| **P0 (Acil)** | Üretimde varsayılan `PuskulAdmin123` tohumlamasını kaldır; `ADMIN_*` değişkenlerini zorunlu kıl | `Program.cs`, `render.yaml`, `.env.example` | Güvenlik / DevOps | Bilinen varsayılan şifreyle canlı sistem ele geçirilmesini önler. |
| **P0 (Acil)** | Kalıcı disk (`disks:`) + şifreli DataProtection + SQLite yedekleme (Litestream/R2 veya PostgreSQL) kur | `render.yaml`, `Program.cs`, `SqliteConnectionFactory.cs` | Veritabanı / DevOps | Her deploy/restart'ta tüm veritabanı ve oturumların silinmesini kalıcı olarak çözer. |
| **P0 (Acil)** | `sw.js` `NO_CACHE_PREFIXES` listesine `'/admin'` ekle | `wwwroot/sw.js` | Frontend / Güvenlik | Hassas admin/öğrenci sayfalarının istemci SW önbelleğine sızmasını engeller. |
| **P0 (Acil)** | Görev 1 `PuskulGuide` rehberini `predict` moduna uyarla | `python-puskul-guide.js` | Ürün / Pedagoji | İlk kez giren öğrencinin kırık rehberle karşılaşmasını önler. |
| **P0 (Acil)** | `💬 Anlam` tıklamasında `hint` telemetrisini gönder | `python-academy-controller.js` | Ürün / Analitik | Araştırma paneli ve Excel `İpucu` sütununun gerçek veri toplamasını sağlar. |
| **P0 (Acil)** | CI'a `npm run test:python` (21) + `lovec --selftest` (8) + HTTP entegrasyon smoke testleri ekle | `.github/workflows/ci.yml`, `tests/` | QA / DevOps | JS müfredat, Lua motor ve HTTP regresyonlarının ana dala sızmasını engeller. |
| **P1 (Kısa Vade)** | `stage.html` inline JS'ini `stage-boot.js`'ye taşı, `maximum-scale=1`'i kaldır, CSP `'unsafe-inline'`'ı sil | `scripts/build-love.mjs`, `wwwroot/love/stage.html`, `SecurityHeadersMiddleware.cs` | Güvenlik / Frontend | Gerçek XSS CSP koruması ve WCAG 1.4.4 uyumu sağlar. |
| **P1 (Kısa Vade)** | `ExcelExportService.NeutralizeFormula` (`TrimStart` + `\t\r\n`), `AllowedHosts`, `X-Forwarded-For` proxy kısıtı, OTP kaba kuvvet kilidi ve üretimde OTP konsol logu engeli | `ExcelExportService.cs`, `appsettings.Production.json`, `Program.cs`, `TeacherAuthService.cs`, `SmtpEmailSender.cs` | Güvenlik / Backend | Formül enjeksiyonu, Host Header/XFF atlama ve OTP sızıntısını kapatır. |
| **P1 (Kısa Vade)** | `selftest.lua`, `levels_standalone.lua` ve `verify-python-questions.mjs:254`'ü A–F kapılarına güncelle; `stage_won` telemetrisini ekle | `game/love/src/*`, `tests/verify-python-questions.mjs`, `python-academy-controller.js` | QA / Ürün | A–F kapı motoru test kapsamını %0'dan tam kapsama çıkarır; 30 aşama verisi toplanır. |
| **P1 (Kısa Vade)** | `.dockerignore` + Bootstrap ~6,5 MB temizliği + `Dockerfile HEALTHCHECK` + Trivy `exit-code: 1` + `ILogger` geçişi | `.dockerignore`, `wwwroot/lib/bootstrap/`, `Dockerfile`, `security-scan.yml`, Controllers | DevOps / Performans | İmaj ve ağ boyutunu ciddi oranda küçültür, güvenlik ve gözlemlenebilirlik kapısı açar. |
| **P1 (Kısa Vade)** | LÖVE2D iframe timeout + `sandbox`, modal focus-trap, skip-link, global hata sınırı, `stage_won` timer iptali | `love-stage-bridge.js`, `python-academy-controller.js`, `_Layout.cshtml`, `Task.cshtml` | Frontend / A11y | Mobil/okul ağlarında dayanıklılık ve WCAG AA erişilebilirlik kazandırır. |
| **P1 (Kısa Vade)** | SQLite async/transaction + eksik indeksler + `TeacherController.Dashboard` N+1 giderimi + `IHttpClientFactory` | `ProjectA.Data`, `ProjectA.Services`, `TeacherController.cs` | Backend / Veritabanı | 30–60 öğrencilik eşzamanlı sınıf yükünde `SQLITE_BUSY` ve yavaşlama riskini giderir. |
| **P1 (Kısa Vade)** | SEO temeli (`robots.txt`, `sitemap.xml`, OG/Twitter/JSON-LD) + `README.md`/`Index.cshtml`/`_Layout.cshtml` metin uyumu | `wwwroot/`, `Views/Shared/_Layout.cshtml`, `Views/Home/Index.cshtml`, `README.md` | Ürün / SEO | Arama motoru indekslenmesi ve tutarlı ürün iletişimi sağlar. |
| **P2 (Orta Vade)** | Testleri xUnit + `WebApplicationFactory` + Playwright E2E + SQLite yük testlerine taşı | `tests/ProjectA.UnitTests`, `tests/ProjectA.IntegrationTests` | QA | Üretim DLL'inden test kodunu çıkarır; tam uçtan uca güvence sağlar. |
| **P2 (Orta Vade)** | 50-görev kalıntılarını ve 500+ satır mega CSS/JS/Lua dosyalarını temizle/böl; WASM/font/SVG sıkıştırması yap | `ClassroomAnalyticsService.cs`, `ReportExportService.cs`, `wwwroot/css/*`, `game/love/` | Kod Kalitesi / Performans | `GEMINI.md` tam uyumu ve %60+ daha hızlı ilk yükleme sağlar. |
| **P2 (Orta Vade)** | KVKK m.9/m.10 metin güncellemesi, audit logging, SD/Medyan + Öğrenme/Transfer alt skorları, Admin arama/filtre + anonim Excel | `Privacy.cshtml`, `ResearchAnalyticsService.cs`, `ExcelExportService.cs`, `Views/Admin/Dashboard.cshtml` | KVKK / Ürün | Etik kurul, akademik yayın ve KVKK tam uyumluluğu kazandırır. |
| **P3 (Uzun Vade)** | PRIMM (fill/parsons/debug) + Bölüm 2, Worked-Example Trace, TOTP 2FA, OpenTelemetry/Sentry, Görev 10 sertifika, ağ-duyarlı WASM yükleyici | Tüm katmanlar | Büyüme / v2 | BİLSEM üst düzey tavan etkisini kaldırır ve kurumsal ölçeklenebilirlik sağlar. |

---

## 5. Sonuç ve Yayın Öncesi Kontrol Listesi (Go-Live Checklist)

**Püskül Python Akademi**, pedagojik kurgusu, 4 projeli temiz N-Tier mimarisi, sıfır CDN yaklaşımı ve LÖVE2D/SVG çift motoruyla pilot uygulamalar için sağlam bir temel sunmaktadır. Ancak gerçek sınıflarda ve bilimsel veri toplama süreçlerinde **canlı yayına (production)** çıkmadan önce aşağıdaki kontrol listesinin tamamı işaretlenmelidir:

- [ ] **Yetkilendirme & 2FA:** `AdminController` `[Authorize(Roles = "Admin")]` ile sınırlandı ve admin girişinde 2FA/OTP zorunlu kılındı.
- [ ] **Kimlik Bilgileri:** Üretimde `PuskulAdmin123` fallback'i kaldırıldı; güçlü `ADMIN_USERNAME` / `ADMIN_PASSWORD` ortam değişkenleriyle atandı.
- [ ] **Kalıcı Veri & Yedekleme:** Render üzerinde kalıcı disk (`disks:`) veya yönetilen PostgreSQL + otomatik günlük yedekleme + şifreli DataProtection anahtarları yapılandırıldı ve geri yükleme testi yapıldı.
- [ ] **PWA Güvenliği:** `wwwroot/sw.js` `NO_CACHE_PREFIXES` listesine `'/admin'` eklendi ve `CACHE_VERSION` artırıldı.
- [ ] **CSP & Inline JS:** `stage.html` inline betiği `stage-boot.js`'ye taşındı, `maximum-scale=1` kaldırıldı ve CSP `script-src` üzerinden `'unsafe-inline'` çıkarıldı.
- [ ] **Üretim Güvenlik Sertleştirmesi:** `AllowedHosts` üretim alan adına kısıtlandı, `ForwardedHeaders` güvenilen vekille sınırlandı, `CookieSecurePolicy.Always` etkinleştirildi, `SmtpEmailSender` üretimde düz metin OTP loglamıyor ve `ExcelExportService.NeutralizeFormula` boşluk/kontrol karakterlerini yakalıyor.
- [ ] **Pedagoji & Araştırma Verisi:** Görev 1 `PuskulGuide` `predict` moduna uyarlandı, `💬 Anlam` (`hint`) ve `stage_won` telemetrileri sunucuya kaydedilip Excel'de doğrulandı.
- [ ] **CI/CD Kalite Kapısı:** GitHub Actions üzerinde `.NET --test`, `npm run test:python`, `lovec --selftest` (A–F kapı testleri dahil) ve kırıcı Trivy (`CRITICAL`) taraması yeşil geçiyor.
- [ ] **KVKK & Erişilebilirlik:** `Privacy.cshtml` Veri Sorumlusu iletişim, saklama süresi ve yurt dışı aktarım bilgisini içeriyor; modallarda focus-trap ve `_Layout.cshtml`'de skip-link aktif.
