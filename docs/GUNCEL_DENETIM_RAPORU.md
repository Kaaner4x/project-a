# 🐍 Püskül Python Akademi — Güncel Tam Yığın Teknik, Güvenlik, Veritabanı ve Pedagoji Denetim Raporu

**Denetim Tarihi:** 18 Aralık 2026 *(Post-Neon PostgreSQL & Slug / Admin-Only Refactor Sonrası)*  
**Denetlenen Sistem:** Püskül Python Akademi (`project-a.sln` — 4 Projeli .NET 10 N-Tier MVC + Neon PostgreSQL / SQLite Çift Sağlayıcı + LÖVE2D/Lua WASM + SVG Fallback + 10 Görev / 30 Aşama A–F Kapılı Predict Müfredatı)  
**Denetim Politikası:** %100 salt-okunur kod incelemesi ve canlı derleme/test yürütmesi; kaynak kodda hiçbir değişiklik yapılmamıştır.

---

## 1. Yönetici Özeti ve 7 Alanlık Olgunluk Puanlaması

Son mimari dönüşümle birlikte **Püskül Python Akademi** önemli bir olgunluk sıçraması kaydetmiştir: Neon PostgreSQL desteği (`DATABASE_URL` ile otomatik DI seçimi), `/Akademi/Gorev/{slug}` URL yapısı ve sunucu taraflı sıralı görev kilidi, `'unsafe-inline'` içermeyen sıkı `script-src` CSP politikası, harici `stage-boot.js`, `sw.js` `/admin` önbellek hariç tutması, OpenXML formül enjeksiyon koruması (`TrimStart` + kontrol karakterleri), `AdminController` yapılandırılmış denetim logları ve CI'da `npm run test:python` otomasyonu başarıyla devreye alınmıştır. Canlı doğrulamada **336/336 otomatik test** 0 uyarı ve 0 hata ile geçmiştir.

Bununla birlikte, **canlı okul / üretim (production) yayını öncesinde giderilmesi gereken 3 adet P0 (Acil / Engelleyici) bulgu** mevcuttur:
1. **🔴 Güvenlik Açığı (P0) — Üretimde Varsayılan `ADMIN_PASSWORD` Fallback'i ve Parola Üzerine Yazma (`src/ProjectA.Web/Program.cs:198-212`, `TeacherAuthService.cs:482-498`):** `ADMIN_PASSWORD` ortam değişkeni boşsa uygulama üretimde dahi fail-closed durmak yerine yalnızca uyarı basıp `admin@puskul.local` / `PuskulAdmin123` ile başlar; üstelik `syncPasswordAndRole: true` olduğu için env yanlışlıkla boş bırakılırsa mevcut üretim admin parolasını `"PuskulAdmin123"` ile ezer!
2. **⚠️ Eksik (P0) — Üretim Neon PostgreSQL Veri Katmanı İçin %0 Gerçek Entegrasyon Testi (`src/ProjectA.Data/Postgres/`, `Repositories/Postgres/`):** Üretimde çalışan 755 satırlık Npgsql/SQL kodu CI'da gerçek PostgreSQL üzerinde hiç çalıştırılmamaktadır (`LmsTests.cs` yalnızca SQLite üzerinde koşar); bu durum SQLite ↔ PostgreSQL şema/davranış sapmalarının (`EmailVerified` vs `IsEmailVerified`, `IsActive = 1` filtresi vb.) gözden kaçmasına yol açmıştır.
3. **⚠️ Eksik (P0) — HTTP / `WebApplicationFactory<Program>` Entegrasyon Testleri %0:** `AdminController`, `StudentJoinController`, `AcademyController` oturumlu/slug kilit akışı, `RateLimiter` (429), CSRF reddi (`400`), gerçek HTTP güvenlik başlıkları ve `/health/*` uçları HTTP katmanında hiç test edilmemektedir.

### 7 Alanlık 10 Üzerinden Puanlama Tablosu

| # | Denetim Alanı | Puan (10 Üzerinden) | Durum | Özet Değerlendirme |
|---:|---|---:|---|---|
| **1** | **Mimari ve Kod Kalitesi (`GEMINI.md`)** | **7.2 / 10** | İyi | 4 projeli N-Tier akışı ve DI sağlayıcı değişimi temiz; `/Akademi` N+1 kilit döngüsü, 10 adet >500 satır dosya (3'ü >1000 satır CSS) ve `TeacherController` sonrası ~1.500+ satır ölü LMS kodu temizlenmeli. |
| **2** | **Güvenlik ve Gizlilik (OWASP Top 10 & KVKK)** | **7.5 / 10** | İyi | Sıkı CSP (`'unsafe-inline'` yok), %100 parametreli SQL, 0 XSS, formül koruması ve iframe `sandbox`/`postMessage` çok güçlü; `PuskulAdmin123` fallback (P0), görev kilidi/telemetri atlama, eksik `Admin` rol claim'i ve güncel olmayan `Privacy.cshtml` düzeltilmeli. |
| **3** | **Veritabanı (Neon PostgreSQL & SQLite)** | **6.8 / 10** | Orta-İyi | Neon SSL + havuzlama ve SQLite WAL/indeksler sağlam; ancak SQLite ↔ Postgres şema/filtre sapması, tamamen senkron repository'ler, `NpgsqlDataSource` eksikliği, migration/yedekleme ve transaction yokluğu giderilmeli. |
| **4** | **Ön Yüz, PWA ve LÖVE2D/Lua Oyun Motoru** | **7.6 / 10** | İyi | `stage-boot.js`, `sw.js` `/admin` koruması, Bootstrap temizliği ve `sandbox`+timeout sorunları çözülmüş; `PuskulGuide` spotlight seçici hatası (`.py-pathfork-actions`), kullanılmayan editör JS/CSS yükü ve 5,18 MB WASM precache iyileştirilmeli. |
| **5** | **DevOps, Dağıtım (Render + Neon) & Gözlemlenebilirlik** | **6.8 / 10** | Orta-İyi | Neon kalıcılığı, temiz `.dockerignore`, JSON loglama ve CI Node testi artı; ancak `aspnet:10.0` imajında `curl` olmadığı için kırık Docker `HEALTHCHECK`, Render ephemeral diskte DataProtection anahtar kaybı ve kırıcı olmayan Trivy/NuGet kapıları çözülmeli. |
| **6** | **Test ve Kalite Güvencesi (QA)** | **6.5 / 10** | Orta-İyi | 336/336 canlı kontrol yeşil; ancak Neon Postgres (%0), HTTP/WebApplicationFactory (%0), Playwright E2E (%0), 30+ öğrenci yük testi (%0) ve CI LÖVE2D selftest eksik; `Tests/` hâlâ üretim DLL'ine gömülü. |
| **7** | **Pedagoji ve Ürün (5–8. Sınıf / BİLSEM)** | **7.5 / 10** | İyi | 10 görev / 30 aşama A–F kapı kurgusu, kilitli transfer sınavı, slug URL'ler ve 5 sayfalı bilimsel Excel çok güçlü; tamamlama→sonraki görev yarış koşulu, `README.md`/`Privacy.cshtml` çelişkileri, tanılayıcı hata mesajları ve SEO tamamlanmalı. |
| — | **GENEL ORTALAMA** | **7.1 / 10** | **Güçlü Pilot / P0 Sonrası Üretime Hazır** | **Çekirdek mühendislik, güvenlik ve pedagoji yüksek seviyede; 3 P0 ve öncelikli P1 maddeleri kapatıldığında canlı okul/araştırma dağıtımına tam hazır.** |

---

## 2. Canlı Doğrulama ve Test Sonuçları

Tüm derleme ve test paketleri 18 Aralık 2026 tarihinde doğrudan yerel çalışma alanında çalıştırılarak doğrulanmıştır:

| Komut | Sonuç | Çıkış Kodu |
| :--- | :--- | :---: |
| `dotnet build project-a.sln -c Release --no-restore --nologo -m:1 /p:UseSharedCompilation=false` | **Başarılı — 0 Uyarı, 0 Hata** (4 proje: Domain, Data, Services, Web — 10.23 sn) | `0` |
| `dotnet run --project src/ProjectA.Web/ProjectA.Web.csproj -c Release --no-build --no-launch-profile -- --test` | **TOTAL TESTS: 304 \| PASSED: 304 \| FAILED: 0** | `0` |
| `node tests/verify-python-questions.mjs` | **TOTAL CHECKS: 23 \| PASSED: 23 \| FAILED: 0** | `0` |
| `& "C:\Program Files\LOVE\lovec.exe" game/love --selftest` | **LUA LOVE2D SELFTEST: TOTAL=9 \| PASSED=9 \| FAILED=0** | `0` |
| **GENEL TOPLAM** | **336 / 336 CANLI KONTROL BAŞARILI (0 Hata, 0 Uyarı)** | — |

---

## 3. Alan Bazlı En İnce Ayrıntısına Kadar Analiz

### 3.1. Alan 1 — Mimari ve Kod Kalitesi (`GEMINI.md`) — **7.2 / 10**

#### ✅ Güçlü Yönler
- **4 Projeli N-Tier Bağımlılık Akışı:** `ProjectA.Web → ProjectA.Services → ProjectA.Data → ProjectA.Domain` akışı `.csproj` düzeyinde derleyici tarafından zorunlu kılınmıştır.
- **Temiz DI Veritabanı Değişimi:** `src/ProjectA.Web/Program.cs:46-67` `DATABASE_URL` / `ConnectionStrings:Postgres` varlığına göre 4 PostgreSQL ve 4 SQLite repository'sini arayüzler üzerinden değiştirir.
- **Merkezi Oturum Yardımcıları & Denetim Logları:** `CookieSignInHelper.cs` oturum açma kodunu merkezileştirmiş; `AdminController.cs:16-28,46,57,64,104,116,128` `ILogger<AdminController>` kullanmaktadır.

#### 📏 500 Satırı Aşan Dosyalar Envanteri (`[IO.File]::ReadAllLines` — Tam Liste: 10 Dosya, 3'ü >1.000 Satır)

| Satır | Dosya Yolu | Değerlendirme |
|---:|---|---|
| **1.257** | `src/ProjectA.Web/wwwroot/css/python-academy.css` | >1.000 mega dosya (`GEMINI.md` Madde 2 ihlali; ölü editör kuralları içerir) |
| **1.056** | `src/ProjectA.Web/wwwroot/css/site.css` | >1.000 mega dosya (`GEMINI.md` Madde 2 ihlali) |
| **1.025** | `src/ProjectA.Web/wwwroot/css/adventure-path.css` | >1.000 mega dosya (`GEMINI.md` Madde 2 ihlali) |
| **686** | `tests/verify-python-questions.mjs` | Test doğrulama betiği |
| **647** | `src/ProjectA.Web/wwwroot/js/adventure-path.js` | Frontend harita denetleyicisi |
| **621** | `src/ProjectA.Services/Implementations/TeacherAuthService.cs` | Tek >500 satırlık C# dosyası |
| **586** | `src/ProjectA.Web/wwwroot/js/python-academy/python-slot-editor.js` | Editör bileşeni (büyük bölümü ölü sürükle-bırak kodu) |
| **577** | `src/ProjectA.Web/wwwroot/js/python-academy/python-academy-controller.js` | Görev orkestratörü |
| **573** | `game/love/src/path_fork_renderer.lua` | LÖVE2D sahne çizici |
| **512** | `src/ProjectA.Web/wwwroot/js/python-academy/path-fork-engine.js` | SVG sahne motoru |

#### Bulgular
- **❌ Hatalı (Bug) [P1] — `/Akademi` Sayfasında N+1 Veritabanı Döngüsü (`src/ProjectA.Web/Controllers/AcademyController.cs:133-152`):** `GetMaxUnlockedTaskIdForCurrentVisitor()` giriş yapmış öğrenci için `for (int id = 1; id <= total; id++)` döngüsünde her görev için `_studentService.IsTaskUnlockedForStudent(studentId, id)` çağırır; tek `/Akademi` yüklemesinde 30'a varan DB sorgusu (Neon WAN gecikmesiyle ~1–2 sn) oluşur. Tek bir `GetMaxUnlockedTaskId(studentId)` metoduyla 1–2 sorguya indirilmelidir.
- **⚠️ Eksik [P1] — `Tests/` Üretim Assembly'si İçinde (`src/ProjectA.Web/Program.cs:23-27`, `Tests/UnitTests.cs`, `Tests/LmsTests.cs`):** Ayrı bir xUnit test projesi yoktur; test kodu `ProjectA.Web.dll` üretim paketine derlenmektedir.
- **🔧 Geliştirilmeli [P1] — `TeacherController` Sonrası Kalan ~1.500+ Satırlık Ölü LMS Kodu (`GEMINI.md` Madde 3 — YAGNI):** Mevcut 4 controller'da `IClassroomService`, `IClassroomAnalyticsService`, `IReportExportService` ve `IEmailSender` hiç kullanılmadığı hâlde `Program.cs:69,72,74,77` bunları hâlâ DI'ya kaydeder; `ClassroomService.cs`, `ClassroomAnalyticsService.cs`, `ReportExportService.cs`, `SmtpEmailSender.cs`, `ClassroomAnalyticsDto.cs`, `ClassroomInsightsDto.cs` ve `TeacherAuthService.cs` (621 satır) içindeki kayıt/2FA/e-posta/şifre sıfırlama metotlarının çoğu yalnızca `LmsTests.cs` tarafından çağrılır.
- **🔧 Geliştirilmeli [P2] — Cookie Okuma Kod Tekrarı (DRY İhlali):** `ReadSignedStudentId()` metodu `AcademyController.cs:154-168` ve `StudentJoinController.cs:21-34` içinde birebir kopyalanmıştır (`IStudentCookieAccessor` servisine taşınmalı).
- **🔧 Geliştirilmeli [P2] — `OnValidatePrincipal` Her Admin İsteğinde DB Okuması (`Program.cs:107-128`):** Her yetkili admin isteğinde `authService.GetById(teacherId)` ile Neon PostgreSQL'e senkron sorgu atılır (`IMemoryCache` ile 30 sn önbellekleme önerilir).
- **🔧 Geliştirilmeli [P2] — Çifte Statik Dosya Pipeline'ı (`Program.cs:234-237,243`):** `UseStaticFiles` `MapStaticAssets` önünde çağrıldığı için `.wasm`/`.data`/`.love` dışındaki dosyaları da yakalayıp ön-sıkıştırmayı gölgeler.
- **💡 Yeni Fikir [P3] — Minimal Admin-Only Sadeleştirme:** Self-service öğretmen LMS geri dönmeyecekse kullanılmayan servis/DTO/testler arşivlenip `TeacherAuthService` `<200` satırlık `AdminAuthService` olarak sadeleştirilebilir.

---

### 3.2. Alan 2 — Güvenlik ve Gizlilik (OWASP Top 10 & KVKK) — **7.5 / 10**

#### ✅ Güçlü Yönler
- **Sıkı CSP (`script-src` `'unsafe-inline'` Yok):** `SecurityHeadersMiddleware.cs:7-19` `script-src 'self' 'wasm-unsafe-eval'` ve tam güvenlik başlıkları setini uygular; `Program.cs:39,172-177` `AddServerHeader = false` ve HSTS (365g + `IncludeSubDomains` + `Preload`) etkindir.
- **Sıfır XSS, Open Redirect ve SQLi Yüzeyi:** 0 `@Html.Raw`, 0 dinamik `innerHTML`, 0 `eval()`/`new Function()`/`onclick=`; tüm 4 SQLite ve 4 PostgreSQL deposu %100 parametreli SQL kullanır.
- **Formül Enjeksiyonu & Iframe Sertleştirmesi:** `ExcelExportService.cs:273-282` (`NeutralizeFormula`) ve `ReportExportService.cs:91-106` (`EscapeCsv`) `TrimStart()` + `\t\r\n` korumasına sahiptir; `love-stage-bridge.js:75,107-120` ve `stage-boot.js:17,37-41` `sandbox="allow-scripts allow-same-origin"` ile çift yönlü `ev.origin` + `ev.source` doğrulaması yapar.
- **Slug & Admin Korumaları:** `AcademyController.cs:51-64` sayısal slug, geçersiz karakter ve `?id=`/`?taskId=`/`?gorev=` parametrelerini reddeder; `AdminController.cs:44-49,57,64,104,116,128` honeypot ve yapılandırılmış denetim logları içerir.

#### Bulgular
- **🔴 Güvenlik Açığı [P0] — Üretimde Varsayılan `ADMIN_PASSWORD` Fallback'i ve Parola Üzerine Yazma (`src/ProjectA.Web/Program.cs:198-212`, `TeacherAuthService.cs:482-498`):** `ADMIN_PASSWORD` atanmadığında uygulama durmak yerine `"PuskulAdmin123"` kullanır; `syncPasswordAndRole: true` nedeniyle Render'da env boş bırakılırsa mevcut admin parolası `"PuskulAdmin123"` ile ezilir. Üretimde fail-closed istisna fırlatılmalıdır.
- **🔴 Güvenlik Açığı [P1] — Sıralı Görev Kilidi ve Telemetri Bütünlüğü Atlatılabilir (`AcademyController.cs:86-116`, `StudentJoinController.cs:122-135`, `StudentSessionService.cs:221-251`):** `RecordTelemetry` `IsTaskUnlockedForStudent` kontrolü yapmaz; oturumlu öğrenci `POST /api/telemetry/event` ile çözmeden tüm görevleri tamamlanmış işaretleyebilir. Misafirler için `POST /api/academy/complete` herhangi bir çözüm kanıtı istemez. Her iki uç nokta `[IgnoreAntiforgeryToken]` taşır (`AcademyController.cs:87`, `StudentJoinController.cs:123`).
- **🔴 Güvenlik Açığı [P1] — `AdminController` Rol Denetimi Yapmıyor & `CookieSignInHelper` Rol Claim'i Yazmıyor (`Configuration/CookieSignInHelper.cs:12-18`, `AdminController.cs:68,76,87,97,111,123`):** `Program.cs:211` `role: "Admin"` tohumlasa da `ClaimTypes.Role` çereze eklenmez ve `AdminController` yalnızca `[Authorize]` kullanır (`[Authorize(Roles = "Admin")]` eklenmeli).
- **🔴 Güvenlik Açığı [P1] — `X-Forwarded-For` Sahteciliği ile Rate-Limit Atlama (`Program.cs:136-165,179-185`):** `KnownIPNetworks.Clear()` ve `KnownProxies.Clear()` nedeniyle güvenilen vekil dışından sahte `X-Forwarded-For` başlığı gönderilerek IP bazlı hız sınırları (`auth` 10/dk, `join` 15/dk, `telemetry` 90/dk) atlatılabilir.
- **🔴 Güvenlik Açığı [P1] — Öğrenci Oturumu Taklit / Devralma (`StudentSessionService.cs:77-85`):** `/Katil` ekranında mevcut bir öğrencinin `FullName + GradeSection` bilgisini giren herkes PIN/doğrulama olmadan oturumu ve imzalı `puskul_student_session` çerezini devralabilir.
- **❌ Hatalı (Bug) [P1] — `Views/Home/Privacy.cshtml` KVKK Metni Güncel Mimariyle Çelişiyor (`Views/Home/Privacy.cshtml:38-50`):** Misafir ilerlemesinin sunucuya gönderilmediğini söyler (`L38`; oysa `/api/academy/complete` ve `puskul_academy_progress` çerezi kullanılır), kaldırılan "Öğretmen Hesapları" ve yalnızca "SQLite"dan bahseder (`L39`), çerez listesinde `puskul_academy_progress` eksiktir (`L41`) ve `render.yaml:6` (Render Frankfurt) + Neon PostgreSQL yurt dışı barındırmasına rağmen yurt dışına aktarım olmadığını beyan eder (`L48`, KVKK m.9).
- **⚠️ Eksik [P1] — Render Free Üzerinde Geçici & Şifresiz DataProtection Anahtarları (`Program.cs:79-84`, `render.yaml:5,18-19`):** `PUSKUL_KEYS_PATH=/app/App_Data/keys` kalıcı disk olmadan şifresiz XML olarak tutulur; her restart/uyku sonrası tüm imzalı çerezler (`puskul_teacher_auth`, `puskul_student_session`, `puskul_academy_progress`) geçersizleşir.
- **❌ Hatalı (Bug) [P2] — SMTP Yoksa Düz Metin OTP Konsola Yazılıyor (`SmtpEmailSender.cs:104-108`):** E-posta sağlayıcısı yoksa 6 haneli kodları `Console.WriteLine` ile üretim loglarına yazar ve `true` döner.
- **❌ Hatalı (Bug) [P2] — `_loginLockouts` Sınırsız Bellek Büyümesi & Kısmi OTP Kilidi (`TeacherAuthService.cs:29-30,180,239,371,460,537-549`):** Süresi dolmuş kilit girişleri temizlenmez (bellek sızıntısı + restart'ta sıfırlanır); `IncrementCodeFailures` yalnızca `VerifyLoginCode`'da çağrılır (`VerifyEmail`, `ConfirmEmailChange`, `CompletePasswordReset`'te eksik).
- **⚠️ Eksik [P2] — KVKK Veri Sorumlusu İletişim & Otomatik İmha Politikası (`Views/Home/Privacy.cshtml:27-33`), `AllowedHosts: "*"` (`appsettings.Production.json:17`) ve `npm` Taraması (`.github/dependabot.yml`, `security-scan.yml`).**
- **🔧 Geliştirilmeli [P2] — Çerez `Secure` Bayrağı, Postgres `SslMode`, PBKDF2 ve Trivy:** `puskul_student_session` (`StudentJoinController.cs:48`) ve `puskul_academy_progress` (`AcademyController.cs:194`) üretimde `Secure = true` olmalı; `PostgresConnectionFactory.cs:34,65-73` `VerifyFull` ve üretimde `sslmode=disable` yasağı uygulamalı; `TeacherAuthService.cs:15,584` min. 10–12 karakter parola ve `600_000` PBKDF2 iterasyonu kullanmalı; Trivy `exit-code: '1'` yapılmalı (`.github/workflows/security-scan.yml:77,96`).
- **🔧 Geliştirilmeli [P3] — `DotEnvLoader` Yalnızca `Development`'ta Çalışmalı (`Program.cs:29`, `DotEnvLoader.cs:39-48`) & CSP `style-src 'unsafe-inline'` Kaldırılmalı (`SecurityHeadersMiddleware.cs:10`).**
- **💡 Yeni Fikir [P2/P3]:** Neon PostgreSQL tabanlı şifreli `DataProtectionKeys` key ring; tek tık anonimleştirilmiş Excel (`/Admin/ExportExcel?anon=1`, KVKK pseudo-anonymization); `/.well-known/security.txt` ve CSP `report-to`.

---

### 3.3. Alan 3 — Veritabanı (Neon PostgreSQL & SQLite) — **6.8 / 10**

#### ✅ Güçlü Yönler
- **Neon PostgreSQL Entegrasyonu:** `PostgresConnectionFactory.cs:28-39` URI `DATABASE_URL` ayrıştırma, `SslMode.Require`, `Pooling = true`, `MaxPoolSize = 20`, `Timeout = 15` ve `PostgresHealthCheck.cs:15-34` içerir.
- **Atomik Upsert & SQLite Sertleştirme:** Tüm 8 repository parametreli SQL ve `ON CONFLICT (StudentId, TaskId) DO UPDATE` (`PostgresStudentProgressRepository.cs:91-99`, `SqliteStudentProgressRepository.cs:91-99`) kullanır; `SqliteConnectionFactory.cs:32,46-47,106-113,131-132` `WAL`, `foreign_keys = ON`, `busy_timeout = 5000` ve analitik indeksleri tanımlar.

#### Bulgular
- **❌ Hatalı (Bug) [P1] — SQLite ↔ PostgreSQL Şema ve Davranış Uyumsuzluğu (Parity Drift):**
  - Sütun adı farkı: SQLite `Teachers.EmailVerified` (`SqliteConnectionFactory.cs:54`) ↔ Postgres `Teachers.IsEmailVerified` (`PostgresConnectionFactory.cs:103`).
  - Varsayılan değer farkları: `Classrooms.MaxUnlockedChapter` SQLite `3` (`L76`) ↔ Postgres `1` (`L124`); `TargetEndTask` SQLite `0` (`L81`) ↔ Postgres `10` (`L128`); `Students.FieldArea` SQLite `'Diğer'` (`L96`) ↔ Postgres `'Genel Yetenek'` (`L140`).
  - Clamp hatası: `PostgresClassroomRepository.cs:76,122` `TargetEndTask`'ı `Math.Clamp(..., 1, 10)` yapar (`0 = aktif hedef yok` kaydedilemez; `SqliteClassroomRepository.cs:77,120` `0..50`).
  - Eksik filtre: `PostgresClassroomRepository.cs:30,51` `AND IsActive = 1` filtresini unutmuştur (`SqliteClassroomRepository.cs:30,53` uygular).
  - Eksik alan güncellemesi: `PostgresTeacherRepository.cs:137` (`CompletePasswordReset`) `LoginCodeHash`/`LoginCodeExpiresAtUtc` temizlemez (`SqliteTeacherRepository.cs:278-279` temizler); `ConfirmPendingEmail` (`L125`) `IsEmailVerified = 1` set etmez.
- **❌ Hatalı (Bug) [P1] — Tüm 8 Repository Tamamen Senkron + `NpgsqlDataSource` Eksik (`PostgresConnectionFactory.cs:83`):** Tüm DB çağrıları senkrondur (`async`/`CancellationToken` yok); 30+ öğrenci aynı anda telemetri gönderdiğinde Neon WAN gecikmesi altında ASP.NET thread-pool blokajı yaşanır. Her çağrıda `new NpgsqlConnection(_connectionString)` yerine singleton `NpgsqlDataSource` kullanılmalıdır.
- **🔴 Güvenlik Açığı [P1] — Non-URI Connection String'de SSL/Pool Zorunlu Değil (`PostgresConnectionFactory.cs:22-26`):** `DATABASE_URL` standart ADO.NET formatında (`Host=...;...`) verilirse `SslMode=Require`, `MaxPoolSize=20` ve `Timeout=15` eklenmeden aynen döner.
- **⚠️ Eksik [P1] — PostgreSQL Şema Evrimi (Migration) & Yedekleme Stratejisi Yok (`PostgresConnectionFactory.cs:88-173`):** Yalnızca `CREATE TABLE IF NOT EXISTS` çalışır (`SchemaMigrations`/DbUp yok); mevcut Neon tablosuna yeni sütun eklendiğinde uygulanmaz. Otomatik yedekleme/restore tatbikatı yoktur.
- **⚠️ Eksik [P1] — Çoklu Yazmada Transaction Bütünlüğü Yok:** `StudentSessionService.RecordTelemetry` `RecordEvent` + `TouchLastActive` işlemlerini 2 ayrı bağlantıda (2 WAN RTT, transaction'sız) çalıştırır.
- **❌ Hatalı (Bug) [P2] — Postgres Case-Sensitive `UNIQUE` (`PostgresConnectionFactory.cs:100,123`, `PostgresTeacherRepository.cs:32`, `PostgresClassroomRepository.cs:51`):** `lower(Email)` / `upper(JoinCode)` sorguları düz `UNIQUE` indeksini kullanamaz (seq scan) ve büyük/küçük harf varyantları DB düzeyinde engellenmez (`UNIQUE INDEX ON Teachers (lower(Email))` eklenmeli).
- **🔧 Geliştirilmeli [P2] — Postgres Eksik Bileşik İndeks, Native Tip & Tam Tablo Taraması:** `PostgresConnectionFactory.cs:163`'te `(ClassroomId, LastActiveAtUtc DESC)` bileşik indeksi eksik; `INTEGER`/`TEXT` yerine native `BOOLEAN`/`TIMESTAMPTZ` tercih edilmeli; `ResearchAnalyticsService.cs:38-39` her istekte tüm tabloları `GetAll()` ile RAM'e çekiyor.
- **💡 Yeni Fikir [P2/P3]:** `NpgsqlDataSource` + `async` + tek PostgreSQL CTE ile atomik telemetri (1 WAN RTT); `HybridCache`/`IMemoryCache` analitik önbelleği + `Channel<T>` batch telemetri kuyruğu.

---

### 3.4. Alan 4 — Ön Yüz, PWA ve LÖVE2D/Lua Oyun Motoru — **7.6 / 10**

#### ✅ Güçlü Yönler
- **Önceki Kritik Bulgular Kapatıldı:** `stage.html` inline JS'i harici `stage-boot.js`'ye taşındı, `maximum-scale=1` kaldırıldı, `sw.js` `/admin` önbellek sızıntısı kapatıldı, 6,5 MB Bootstrap `.map`/`.rtl` şişkinliği temizlendi, `Task.cshtml` `<h1>` eklendi ve `love-stage-bridge.js`'ye `sandbox` + 8 sn timeout eklendi.
- **Çift Motorlu Sahne Dayanıklılığı:** LÖVE2D WASM başarısız olduğunda veya zaman aşımına uğradığında `PathForkEngine` SVG sahnesine sorunsuz geçiş yapar.

#### Bulgular
- **❌ Hatalı (Bug) [P1] — `PuskulGuide` Kırık Spotlight Seçicisi (`src/ProjectA.Web/wwwroot/js/python-academy/python-puskul-guide.js:21,37,159`):** Görev 1 rehberinin 2. ve 4. adımları `target: '#pyMiniSceneArea .py-pathfork-actions'` arar; ancak `path-fork-engine.js:411,467,480` içindeki gerçek sınıf `.py-pathfork-branches` olduğundan `querySelector` `null` döner ve yön butonlarında spotlight hiç görünmez.
- **❌ Hatalı (Bug) [P2] — `adventure-path.js` Dinamik Kilit Yenileme Eksikliği (`src/ProjectA.Web/wwwroot/js/adventure-path.js:63,106-120`):** `applyNodeStates()` sunucu kilidini ilk render'daki statik `data-server-max-unlocked` özniteliğinden okur; `puskul:student-state-synced` sonrası yeni tamamlanan görevler gelse bile sayfa yenilenmeden kilitli görünebilir.
- **❌ Hatalı (Bug) [P2] — Olay Dinleyici & `ResizeObserver` Sızıntısı (`python-academy-controller.js:224-230,552-564`, `adventure-path.js:53-77,259-320`):** Anonim `document`/`window` dinleyicileri `destroy()` içinde temizlenmiyor; `AdventurePathUI`'da `destroy()` yok ve `roadObserver` (`L77`) `disconnect()` edilmiyor.
- **❌ Hatalı (Bug) [P2] — Ses Motoru Hataları (`wwwroot/js/audio-engine.js:94,123`):** `playNote(..., type)` parametresi yoksayılıp `osc.type = 'sine'` sabitlenmiş; `muted` tercihi `localStorage`'a yazılmadığı için sayfa geçişlerinde sıfırlanıyor.
- **⚠️ Eksik [P1] — Modal Odak Tuzağı, `Escape`, Skip Link ve Çekmece `inert` Eksikliği (`Views/Academy/Task.cshtml:56-79,113-154`, `python-academy-controller.js:542-549`, `Views/Academy/Index.cshtml:157-167`, `Views/Shared/_Layout.cshtml:38-85`):** `#celebrationModal` açılışta ilk odağı taşısa da klavye odak tuzağı (focus trap) ve `Escape` ile kapatma yok (aynı eksiklik `#chapterCheerModal`'da da mevcut); `_Layout.cshtml`'de "İçeriğe geç" (skip link) yok; `#pyEditorDrawer` açıkken arka plan sahnesi `inert`/`aria-hidden` ile kapatılmıyor.
- **⚠️ Eksik [P2] — SW Güncelleme Bildirimi (`pwa-manager.js:19-27`) ve Global İstemci Hata Sınırı (`python-academy-controller.js:27-30`).**
- **🔧 Geliştirilmeli [P1] — Ölü Editör JS ve DOM Yükü (`levels-ch1.js:57-350`, `Views/Academy/Task.cshtml:96,161-162`, `sw.js:30,32`):** 10 görevin tamamı `predict` olmasına rağmen `python-parsons-editor.js` (205 satır, 7,33 KB) her görevde yükleniyor; `python-slot-editor.js` (586 satır, 23,53 KB) içindeki ~400+ satır sürükle-bırak/undo kodu, `Task.cshtml:96`'daki `<canvas id="pyGridCanvas">` ve `python-puskul-guide.js:270-281,302-329` (`demoPlacements`/`_animateChipToSlot`) ölü kod olarak taşınıyor.
- **🔧 Geliştirilmeli [P1] — PWA 5,18 MB WASM Zorunlu Precache Stratejisi (`wwwroot/sw.js:4,24-29,98-111`, `v28`):** `love.wasm` (4,61 MB) + `game.data` (361 KB) + `love.js` (318 KB) ilk ziyarette zorunlu precache ediliyor (30 öğrencide 155+ MB eşzamanlı trafik). `/akademi` zaten `NO_CACHE_PREFIXES` (`L4`) içinde olduğundan `love/*` dosyaları ilk görev açılışında lazy runtime-cache ile alınmalı; hash'li `.css`/`.js` dosyaları `network-first` yerine `stale-while-revalidate`/`cache-first` sunulmalıdır.
- **🔧 Geliştirilmeli [P2] — Mega CSS, Font/SVG Boyutu, 60 Hz MEMFS Poll & Dokunma Hedefi:** 3 CSS dosyası >1.000 satır (`python-academy.css` 1.257, `site.css` 1.056, `adventure-path.css` 1.025); `DejaVuSans-Bold.ttf` (689 KB) Türkçe+Latin subset ile ~35–50 KB'ye, 4 aktif SVG (958 KB) SVGO ile %70+ küçültülebilir; `game/love/src/bridge.lua:94-115` + `main.lua:62` 60 Hz MEMFS okuması 50–100 ms throttle edilebilir; mobilde `.task-header-btn` (`wwwroot/css/site.css:976-978`, `38×38px`) 44×44px'ye çıkarılmalı; `student-telemetry.js:46-91` inline `style.cssText` yerine CSS sınıfı kullanmalı ve `progress-manager.js:150-156` eski 38-görev dalı sadeleştirilmelidir.
- **💡 Yeni Fikir [P3]:** ~120 satırlık hafif salt-okunur `python-code-viewer.js`; `navigator.connection?.saveData` ile ağ-duyarlı LÖVE2D/SVG yükleme; tahmin modunda `1–6` / `A–F` + `Enter` klavye kısayolları.

---

### 3.5. Alan 5 — DevOps, Dağıtım (Render + Neon) ve Gözlemlenebilirlik — **6.8 / 10**

#### ✅ Güçlü Yönler
- **Modernleşen Altyapı:** Neon PostgreSQL + `PostgresHealthCheck`, temizlenmiş `.dockerignore`, `Dockerfile` içinde `global.json`, `ci.yml`'de `concurrency` + `npm run test:python`, `appsettings.Production.json` JSON konsol loglama ve `AdminController` denetim logları aktif.

#### Bulgular
- **🔴 Güvenlik Açığı [P0] — Üretimde Varsayılan `PuskulAdmin123` Düşüşü (`Program.cs:200-212`):** `ADMIN_PASSWORD` yoksa fail-fast durmak yerine `syncPasswordAndRole: true` + `requireLoginCode: false` ile varsayılan parola uygulanır.
- **❌ Hatalı (Bug) [P1] — `Dockerfile` `HEALTHCHECK` Çalışmıyor (`Dockerfile:12,22-23`):** `mcr.microsoft.com/dotnet/aspnet:10.0` çalışma zamanı imajında `curl` kurulu değildir; konteyner Docker/Compose altında `curl: not found` ile kalıcı olarak `unhealthy` durumuna düşer (runtime'a `curl` eklenmeli veya C# `--healthcheck` alt komutu yazılmalı).
- **❌ Hatalı (Bug) [P1] — Render Ephemeral Diskte DataProtection Anahtar Sıfırlanması (`render.yaml:5,18-19`, `Program.cs:79-84`):** Neon ile DB kalıcılığı çözülmüş olsa da Render Free dosya sistemi geçicidir; her deploy/restart/uyku sonrası `/app/App_Data/keys` silinir ve tüm aktif admin/öğrenci/misafir çerezleri düşer.
- **🔴 Güvenlik Açığı [P1] — `appsettings.Production.json:17` `AllowedHosts: "*"`:** Üretimde Render/özel alan adına kısıtlanmalıdır.
- **❌ Hatalı (Bug) [P1] — Trivy Taramaları Kırıcı Değil (`.github/workflows/security-scan.yml:77,96`):** `exit-code: '0'` nedeniyle `CRITICAL,HIGH` zafiyetlerde bile CI yeşil geçer.
- **⚠️ Eksik [P1] — Cold Start, Statik Sıkıştırma & `Cache-Control` (`render.yaml:5`, `Program.cs:230-243`):** `AddResponseCompression` yok; `UseStaticFiles` `MapStaticAssets` önünde olduğu için 4,61 MB `love.wasm` ön-sıkıştırmasız ve `Cache-Control` başlığı olmadan indirilir.
- **⚠️ Eksik [P1] — CI'da LÖVE2D Selftest, WASM Drift Check ve Docker Smoke Test Yok (`.github/workflows/ci.yml:17-61`).**
- **⚠️ Eksik [P1] — Gözlemlenebilirlik & Yedekleme Boşlukları:** `AcademyController`, `StudentJoinController`, `429` rate-limit redleri ve HTTP gecikmeleri loglanmıyor; OpenTelemetry/Prometheus `/metrics`, Sentry, uptime alarmı ve otomatik Neon `pg_dump` + restore tatbikatı yok.
- **❌ Hatalı (Bug) [P2] — CI NuGet Audit Kırıcı Değil (`.github/workflows/ci.yml:49-50`).**
- **⚠️ Eksik [P2] — Dependabot `npm` Ekosistemi Eksik (`.github/dependabot.yml:1-31`).**
- **🔧 Geliştirilmeli [P2] — Docker Sabitleme, `stage-boot.js` Kaynağı, Paket Kilidi & HealthCheck:** `Dockerfile:1,12` hareketli `:10.0` yerine `@sha256` digest/chiseled kullanmalı; `scripts/build-love.mjs:196-213` `stage-boot.js`'yi silinecek `wwwroot/love/` içinden okumak yerine kaynak şablonda tutmalı; `Program.cs:69` kullanılmayan `SmtpEmailSender` kaydı gözden geçirilmeli; `ci.yml:27-33` `cache: true` + `packages.lock.json` + action SHA sabitlemesi eklenmeli; `PostgresHealthCheck.cs:21` / `SqliteHealthCheck.cs:21` her probe'da `EnsureDatabaseInitialized()` çağırmamalı ve `HostOptions.ShutdownTimeout` ayarlanmalıdır.
- **💡 Yeni Fikir [P3]:** Neon PostgreSQL tabanlı şifreli DataProtection deposu; `ci.yml` içinde Docker `/health/ready` smoke testi + `xvfb-run love game/love --selftest`; `build-love.mjs` içinde `love.wasm.br`/`.gz` ön-sıkıştırma.

---

### 3.6. Alan 6 — Test ve Kalite Güvencesi (QA) — **6.5 / 10**

#### ✅ Güçlü Yönler
- **336/336 Canlı Test Yeşil:** `.NET --test` (304/304), `verify-python-questions.mjs` (23/23), `lovec.exe --selftest` (9/9).
- **Yeni Regresyonlar Eklendi:** CI `npm run test:python` (`.github/workflows/ci.yml:41-47`), A–F kapı yanlış seçenek + köprü serileştirme + `stage-boot.js` + Görev 1 `PuskulGuide` regresyonları (`verify-python-questions.mjs:255-261,510-529,538-686`), gerçek `ZipArchive` OpenXML formül testi (`LmsTests.cs:301-325`), slug/kilit/brute-force testleri (`UnitTests.cs:61-86`, `LmsTests.cs:69-81`) ve LÖVE2D 9. test (`selftest.lua:157-190`).

#### Bulgular
- **⚠️ Eksik [P0] — Üretim Neon PostgreSQL Veri Katmanı İçin %0 Gerçek Entegrasyon Testi (`src/ProjectA.Data/Postgres/`, `Repositories/Postgres/`):** 6 dosyadaki **755 satır SQL/Npgsql kodu** yalnızca `UnitTests.cs:256-263`'teki 4 string kontrolüyle kaplı; `LmsTests.cs:21-27` yalnızca SQLite üzerinde koşar.
- **⚠️ Eksik [P0] — HTTP / `WebApplicationFactory<Program>` Entegrasyon Testleri %0:** `AdminController.cs` (120 satır), `StudentJoinController.cs` (122 satır), `HomeController.Error()`, oturumlu `AcademyController.Task(slug)`, `/health/*`, WASM/DATA MIME türleri ve cookie `SecurityStamp` iptali HTTP düzeyinde test edilmiyor.
- **🔴 Güvenlik Açığı [P1] — Güvenlik Kontrolleri Statik `File.ReadAllText` ile Test Ediliyor (`UnitTests.cs:225-254`, `LmsTests.cs:340`):** Yetkisiz `/Admin/Panel` `302`, CSRF `400`, `RateLimiter` `429` ve kurcalanmış çerez reddi gerçek HTTP isteğiyle doğrulanmıyor.
- **❌ Hatalı (Bug) [P1] — `game/love/src/levels_standalone.lua:4-15` Bayat:** 10 seviyenin tamamı hâlâ eski yıldız/çatal yapısında (`stars = { 1, 2, 3 }`, 0 `doors`); `selftest.lua:27-93,141-155` bu bayat verileri test ediyor.
- **⚠️ Eksik [P1] — Playwright E2E (WebGL/WASM + SVG Fallback + 390×844 Mobil + PWA Offline), 30+ Eşzamanlı Öğrenci Yük Testi ve CI LÖVE2D/Drift Kontrolü %0.**
- **❌ Hatalı (Bug) [P2] — Test İzolasyonu Yok (`UnitTests.cs:25-39`, `LmsTests.cs:16-349`):** `try/catch` sarmalayıcısı olmadığından ilk beklenmeyen istisna kalan testleri çalıştırmadan süreci sonlandırır.
- **⚠️ Eksik [P2] — `selftest.lua:95-139` Kapı Köprüsü & Hit-Test Eksik (`doors=A:1:left,...` parse ve A–F tıklama koordinatları yok); `LmsTests.cs:298-325` 5 Excel sayfasının (`sheet1..sheet5`) tamamını doğrulamıyor.**
- **🔧 Geliştirilmeli [P1/P2] — xUnit Projelerine Geçiş (`Program.cs:23-27`), Ölü Test Dallarının Temizliği (`LmsTests.cs:38-272` eski 235 satırlık Teacher/Classroom zinciri, `verify-python-questions.mjs:224-237` ölü `fill`/`debug`/`parsons` dalları) ve `Vitest` JS Birim Testleri.**
- **💡 Yeni Fikir [P1/P2/P3]:** CI'da `postgres:16` service container ile çift-motorlu (`Sqlite` + `Postgres`) kontrat testleri; Playwright E2E + `toHaveScreenshot` + `@axe-core/playwright`; tek komutlu `npm run test:all` + `game.data` drift check.

---

### 3.7. Alan 7 — Pedagoji ve Ürün (5–8. Sınıf / BİLSEM) — **7.5 / 10**

#### ✅ Güçlü Yönler
- **10 Görev / 30 Aşama Sarmal Predict + A–F Kapı Müfredatı (`levels-ch1.js:53-385`, `docs/ORNEK_SORULAR.md:1-117`):** Görev 1–4 `if/elif/else` & iç içe `if`, Görev 5–8 `for` + A–F kapıları, Görev 9–10 `glossaryLockedOff: true` (`levels-ch1.js:313,351`) ile kilitli Transfer Sınavı. Yıldız toplama gürültüsü kaldırılmış (`stars: []`).
- **Düzeltilmiş Görev 1 Rehberi & Tam Telemetri:** `python-puskul-guide.js:8-42` `predict` moduna uyarlanmış; `python-academy-controller.js:194-197,441-445` `💬 Anlam` (`hint`) ve aşama geçiş (`attempt`) telemetrilerini gönderiyor.
- **Slug URL + Düşük Sürtünmeli `/Katil` + 5 Sayfalı Bilimsel Excel (`AcademyController.cs:47-198`, `Views/StudentJoin/Index.cshtml:56-98`, `ResearchAnalyticsService.cs:34-259`, `ExcelExportService.cs:12-150`).**

#### Bulgular
- **❌ Hatalı (Bug) [P1] — Görev Tamamlama → Sonraki Göreve Geçiş Yarış Koşulu (`python-academy-controller.js:508,521-527,544` vs `AcademyController.cs:72-75`):** `sendEvent('complete')` ve `fetch('/api/academy/complete')` `await` edilmeden fire-and-forget gönderilirken kutlama modalı anında açılır. Yavaş mobil/Neon bağlantısında öğrenci *"Sonraki Göreve Geç"* (`Views/Academy/Task.cshtml:136`) linkine hemen basarsa sunucu henüz kilidi açmadan istek ulaşır ve öğrenci `/Akademi` haritasına geri atılır.
- **❌ Hatalı (Bug) [P1] — `README.md`, `Privacy.cshtml`, `robots.txt` ve `_Layout.cshtml` Çelişkileri:** `README.md:7,19` hâlâ `fill`/`parsons`/`debug` ve yalnızca "SQLite" yazar; `Views/Home/Privacy.cshtml:38-41` kaldırılan öğretmen hesapları/SQLite'tan bahseder; `wwwroot/robots.txt:4` kaldırılan `/Ogretmen` yolunu, `Views/Shared/_Layout.cshtml:10` ise `"Teacher"` controller'ını referanslar.
- **⚠️ Eksik [P1] — SEO Meta Etiketleri & `sitemap.xml` Yok (`Views/Shared/_Layout.cshtml:17-34`):** `sitemap.xml`, `rel="canonical"`, OpenGraph (`og:*`), `twitter:card`, `EducationalApplication` JSON-LD ve dinamik `<meta name="description">` eksik.
- **⚠️ Eksik [P1] — Görev Bazlı Pedagojik İpucu Metinleri Boş (`InMemoryPythonTaskRepository.cs:16-45`):** Tüm 10 görevde `hint` alanı `""`.
- **⚠️ Eksik [P2] — İstatistiksel Dağılım (SD/Medyan), Aşama Kırılımı ve Öğrenme–Transfer Ayrımı Yok (`ResearchAnalyticsService.cs:276-293`); Admin Panelinde Arama/Filtre ve Anonim Excel Yok (`Views/Admin/Dashboard.cshtml:16-22,203-289`, `ExcelExportService.cs:60,142`).**
- **🔧 Geliştirilmeli [P1] — Tanılayıcı Hata Geri Bildirimi & Kademeli Sözlük Desteği:** `python-academy-controller.js:15` (`wrongPrediction`) öğrencinin `for` adım sayısında mı yoksa `if/elif` yön kararında mı yanıldığını ayrıştırmıyor. `levels-ch1.js:55-385`'te Görev 1–4 `defaultGlossary: true` (varsayılan açık), Görev 5–8 `false` (isteğe bağlı), Görev 9–10 kilitli kapalı (scaffolding fading) yapılması ve BİLSEM tavan etkisine karşı v2'de daha zorlu yapılar eklenmesi önerilir.
- **🔧 Geliştirilmeli [P2] — Serbest Metin Sınıf/Alan Normalizasyonu (`Views/StudentJoin/Index.cshtml:73-94`, `ResearchAnalyticsService.cs:93-101`), Tek-Bölümlü Harita Oklarının Sadeleştirilmesi (`Views/Academy/Index.cshtml:38-43,140-155`) ve Görev 10 Final Karnesi (`Views/Academy/Task.cshtml:143-151`, `python-academy-controller.js:535-540`).**
- **💡 Yeni Fikir [P2/P3]:** PRIMM sarmal döngüsü + Bölüm 2 (BİLSEM ileri seviye: `i` değişkeni, `and/or/not`, sayaç); 2 hatalı deneme sonrası adım adım Worked-Example Trace; SPSS/R Araştırma Paketi v2 (SD/Medyan/Cohen's d + anonim export); Görev 10 yazdırılabilir öğrenci başarı sertifikası.

---

## 4. Önceliklendirilmiş Eylem Planı (Yol Haritası)

| Öncelik | Eylem Maddesi | İlgili Dosyalar | Alan | Beklenen Etki |
|---|---|---|---|---|
| **P0 (Acil)** | Üretimde `ADMIN_PASSWORD` boşsa fail-closed hata ver; `PuskulAdmin123` fallback'ini ve parola ezme riskini kaldır | `Program.cs`, `TeacherAuthService.cs`, `render.yaml` | Güvenlik / DevOps | Varsayılan şifreyle canlı sistem ele geçirilmesini ve mevcut parolanın ezilmesini engeller. |
| **P0 (Acil)** | CI'da `postgres:16` service container ile gerçek PostgreSQL repository entegrasyon testlerini ekle | `.github/workflows/ci.yml`, `src/ProjectA.Data/Postgres/` | QA / Veritabanı | Üretimdeki 755 satır Postgres SQL kodunu ilk kez gerçek DB üzerinde doğrular. |
| **P0 (Acil)** | `WebApplicationFactory<Program>` ile HTTP entegrasyon testleri yaz (Admin auth, CSRF, RateLimit 429, slug kilit, `/health/*`) | `tests/ProjectA.IntegrationTests` | QA / Güvenlik | Statik `File.ReadAllText` kontrollerini gerçek çalışma zamanı güvencesiyle değiştirir. |
| **P1 (Kısa Vade)** | `CookieSignInHelper`'a `ClaimTypes.Role` ekle, `AdminController`'ı `[Authorize(Roles = "Admin")]` yap; `RecordTelemetry` içine sıralı kilit kontrolü + CSRF ekle | `CookieSignInHelper.cs`, `AdminController.cs`, `StudentSessionService.cs`, `AcademyController.cs` | Güvenlik | Rol derinlemesine savunmasını ve araştırma verisi bütünlüğünü güvence altına alır. |
| **P1 (Kısa Vade)** | SQLite ↔ PostgreSQL şema/filtre/clamp eşitlemesi (`IsEmailVerified`, `IsActive = 1`, `TargetEndTask`, `CompletePasswordReset`, non-URI SSL) | `PostgresConnectionFactory.cs`, `Postgres*Repository.cs`, `Sqlite*Repository.cs` | Veritabanı | Yerel test ile Neon üretim arasındaki sessiz davranış farklarını ortadan kaldırır. |
| **P1 (Kısa Vade)** | Neon PostgreSQL tabanlı şifreli DataProtection key deposu kur; `Dockerfile` `HEALTHCHECK` (`curl` veya `--healthcheck`) düzelt; `AllowedHosts` ve `ForwardedHeaders` kısıtla | `Program.cs`, `Dockerfile`, `render.yaml`, `appsettings.Production.json` | DevOps / Güvenlik | Render restart/uykusunda oturum/çerez düşmesini ve `unhealthy` konteyner hatasını çözer. |
| **P1 (Kısa Vade)** | `/Akademi` N+1 döngüsünü tek `GetMaxUnlockedTaskId(studentId)` sorgusuna indir; `NpgsqlDataSource` + `async` repository + transaction'a geç | `AcademyController.cs`, `ProjectA.Data`, `StudentSessionService.cs` | Mimari / Veritabanı | Neon WAN gecikmesinde sayfa açılışını 10× hızlandırır, 30+ öğrenci yükünde kilitlenmeyi önler. |
| **P1 (Kısa Vade)** | Görev tamamlamada `/api/academy/complete` `await` et; `PuskulGuide` seçicisini `.py-pathfork-branches` yap; `sw.js` `love/*` lazy cache'e al | `python-academy-controller.js`, `python-puskul-guide.js`, `wwwroot/sw.js` | Ön Yüz / Pedagoji | Yarış koşulu geri atmasını, eksik spotlight'ı ve 155 MB sınıf precache yükünü giderir. |
| **P1 (Kısa Vade)** | `Privacy.cshtml` (KVKK m.9/10 + Neon + `puskul_academy_progress`), `README.md`, `robots.txt`, `_Layout.cshtml` güncelle + `sitemap.xml`/OG/JSON-LD ekle | `Privacy.cshtml`, `README.md`, `robots.txt`, `_Layout.cshtml` | KVKK / Ürün / SEO | Yasal KVKK uyumu, dokümantasyon tutarlılığı ve arama motoru görünürlüğü sağlar. |
| **P1 (Kısa Vade)** | Trivy `exit-code: '1'`, CI'a LÖVE2D selftest + Docker smoke + `levels_standalone.lua` A–F güncellemesi + modal focus-trap/skip-link | `security-scan.yml`, `ci.yml`, `game/love/src/`, `Views/` | DevOps / QA / A11y | Güvenlik/kalite kapısını eksiksiz kapatır ve WCAG AA uyumu kazandırır. |
| **P2 (Orta Vade)** | Ölü ~1.500 satır LMS servislerini, ölü `python-parsons-editor.js`/`python-slot-editor.js` kodunu ve 10 adet >500 satır mega dosyayı sadeleştir/böl | `ProjectA.Services`, `wwwroot/css/*`, `wwwroot/js/*`, `path_fork_renderer.lua` | Kod Kalitesi | `GEMINI.md` tam uyumu ve daha düşük bakım/ağ maliyeti sağlar. |
| **P2 (Orta Vade)** | Testleri xUnit'e taşı, Playwright E2E + 30+ öğrenci yük testi ekle; SD/Medyan + Öğrenme/Transfer alt skorları + Admin filtre & anonim Excel ekle | `tests/`, `ResearchAnalyticsService.cs`, `ExcelExportService.cs`, `Views/Admin/` | QA / Ürün | Tam uçtan uca test güvencesi ve akademik yayın kalitesinde analitik sunar. |
| **P3 (Uzun Vade)** | OpenTelemetry/Sentry/Uptime alarmı, `love.wasm.br` ön-sıkıştırma, PRIMM Bölüm 2, Worked-Example Trace, Görev 10 sertifika, `security.txt` | Tüm katmanlar | Gözlemlenebilirlik / v2 | Kurumsal operasyonel izlenebilirlik ve BİLSEM ileri düzey büyüme sağlar. |

---

## 5. Canlıya Çıkış Kontrol Listesi (Go-Live Checklist)

- [ ] **Admin Güvenliği:** Üretimde `PuskulAdmin123` fallback'i kaldırıldı; güçlü `ADMIN_USERNAME` / `ADMIN_PASSWORD` Render ortam değişkenlerinden sağlanıyor; `CookieSignInHelper` `ClaimTypes.Role` yazıyor ve `AdminController` `[Authorize(Roles = "Admin")]` ile korunuyor.
- [ ] **Oturum & Çerez Kalıcılığı:** DataProtection anahtarları Neon PostgreSQL'de şifreli olarak saklanıyor; `puskul_student_session` ve `puskul_academy_progress` çerezleri üretimde `Secure = true`.
- [ ] **Veritabanı Bütünlüğü:** SQLite ↔ PostgreSQL şema/filtre/clamp farkları eşitlendi; `NpgsqlDataSource` + `async` + SSL `VerifyFull` aktif; CI'da gerçek `postgres:16` entegrasyon testleri yeşil geçiyor.
- [ ] **Telemetri & Kilit Güvenliği:** `RecordTelemetry` sıralı görev kilidini doğruluyor; görev tamamlama `await` edilerek sonraki görev yarış koşulu giderildi; `PuskulGuide` `.py-pathfork-branches` spotlight'ı çalışıyor.
- [ ] **Altyapı & Konteyner:** `Dockerfile` `HEALTHCHECK` çalışır hâle getirildi (`healthy`), `AllowedHosts` üretim alan adına kısıtlandı, `ForwardedHeaders` güvenilen vekile sınırlandı ve `AddResponseCompression` etkinleştirildi.
- [ ] **PWA & Performans:** `sw.js` `love/*` dosyalarını lazy runtime-cache ile alıyor (`CACHE_VERSION` artırıldı); `/Akademi` N+1 sorgu döngüsü tek sorguya indirildi.
- [ ] **KVKK & Dokümantasyon:** `Views/Home/Privacy.cshtml` Neon PostgreSQL, Render Frankfurt (KVKK m.9), `puskul_academy_progress` çerezi ve Veri Sorumlusu iletişim bilgisini doğru yansıtıyor; `README.md` ve `robots.txt` güncel.
- [ ] **CI/CD & Gözlemlenebilirlik:** GitHub Actions üzerinde `.NET --test`, `postgres:16` testi, `npm run test:python`, `lovec --selftest`, Docker smoke testi ve kırıcı Trivy (`CRITICAL`) yeşil geçiyor; harici `/health/ready` uptime alarmı bağlı.
