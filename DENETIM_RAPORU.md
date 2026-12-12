# Püskül Python Akademi — Uçtan Uca Teknik, Güvenlik, Pedagoji ve Canlı Yayın Denetim Raporu

**Denetim Tarihi:** 12 Aralık 2026  
**Denetlenen Proje:** Püskül Python Akademi (`project-a.sln` — 4 Projeli .NET 10 N-Tier MVC + SQLite LMS + 50 Görevlik Python Akademi)  
**Referans Standartlar:** `GEMINI.md`, OWASP ASVS / Top 10, 6698 Sayılı KVKK, WCAG 2.1 AA  
**Denetim Politikası:** Salt-okunur inceleme; kaynak kod ve `App_Data/puskul.db` değiştirilmeden `dotnet build`, `--test` paketi ve izole canlı sunucu (`127.0.0.1:5199`) üzerinde ampirik olarak doğrulanmıştır.

---

## 1. Yönetici Özeti

**Püskül Python Akademi**, sıfır harici CDN bağımlılığı, 50 görevlik sarmal Python öğretim kurgusu, `eval()`/`new Function()` kullanmayan özel satır-satır AST yorumlayıcısı, Pointer Events + dokunarak doldurma destekli blok editörü, parametreli SQLite sorguları ve tutarlı öğretmenler arası IDOR izolasyonu ile güçlü bir pedagojik ve çekirdek mühendislik temeline sahiptir. 50 görevin tamamının tanımlı `solution` anahtarlarıyla `PythonAstRunner` üzerinde çözülebildiği, C# (`InMemoryPythonTaskRepository`) ile JS (`levels-ch1..3.js`) müfredatının birebir örtüştüğü ve 513 otomatik assertion'ın tamamının geçtiği doğrulanmıştır.

Buna karşın, okul ve üretim ortamında canlı yayına çıkmadan önce mutlaka giderilmesi gereken **4 Kritik** ve çok sayıda **Yüksek** öncelikli bulgu tespit edilmiştir:
1. **Öğretmen Panelinde Kalıcı XSS (`ClassroomDetail.cshtml:425,429` + `SecurityHeadersMiddleware.cs:9`):** Öğrenci kullanıcı adının satır içi `onsubmit="return confirm('@s.FullName ...')"` içine basılması, tek tırnak içeren bir kullanıcı adıyla (ör. `');alert(1);//`) öğretmen oturumunda kalıcı XSS'e yol açmaktadır (CSP `'unsafe-inline'` bu istismarı engellememektedir).
2. **KVKK Aydınlatma Metni Çelişkisi (`Privacy.cshtml:20,38-43`) ve Çocuk/Veli Onayı Eksikliği:** Gizlilik sayfası hâlâ *"kişisel veri toplanmaz ve sunucu veritabanına aktarılmaz"* beyanını taşırken, gerçekte SQLite veritabanında öğretmen ve 7–14 yaş öğrenci verileri işlenmektedir.
3. **Ephemeral Disk Üzerinde Kalıcı Veri ve Oturum Kaybı (`render.yaml`, `Dockerfile`, `.dockerignore`, `Program.cs:52`):** `render.yaml` (`plan: free`) üzerinde kalıcı disk tanımı yoktur, `AddDataProtection()` anahtarları kalıcı dizine yazılmamaktadır, non-root `Dockerfile` `/app/App_Data` izinlerini hazırlamamaktadır ve `.dockerignore` `App_Data/` klasörünü hariç tutmadığı için yerel veritabanı imaja sızabilmektedir.
4. **Öğrenci Hesap Ele Geçirme, CSV Formül Enjeksiyonu, Rate Limiting Eksikliği ve SW Önbellek Sızıntısı:** Öğrenci katılımında (`/Katil`) PIN/cihaz doğrulaması bulunmadığından sınıf kodunu bilen herhangi biri arkadaşının oturumunu devralabilmektedir; CSV çıktısı `=1+1` gibi formülleri nötralize etmemektedir; `/Ogretmen/Giris`, `/Katil` ve telemetri uçlarında hız sınırlaması yoktur; `sw.js` kimlik doğrulamalı öğretmen sayfalarını önbelleğe almaktadır.
5. **Pedagoji, Erişilebilirlik ve Ölçeklenebilirlik Boşlukları:** `python-code-glossary.js` 18 görevde kullanılan `sari_karo()`/`mor_karo()` sensörlerinden yoksundur; Görev 39 `duvar_var()` ile yanlış-pozitif çözülebilmektedir; boş slotlar klavye/ekran okuyucu etkileşiminden mahrumdur; toplu sertifikadaki `~/images/mascot.png` kırıktır; `SqliteCacheMode.Shared` WAL ile çakışmakta ve 500 öğrencili sınıfta 8 saniyelik `/Live` polling her seferinde 25.000 `StudentTaskStat` + 25.000 `document.querySelector` çalıştırmaktadır.

---

## 2. Skor Kartı

| Alan | Başlık | Skor (0–100) | Kritik | Yüksek | Orta | Düşük | Genel Durum |
|---|---|---:|---:|---:|---:|---:|---|
| **R1** | Çok Katmanlı Mimari & Kod Kalitesi (`GEMINI.md`) | **74** | 0 | 0 | 4 | 1 | 4 projeli yapı iyi; `Web → Data/Domain` referans sızıntısı ve mega CSS/JS dosyaları var |
| **R2** | Veri Katmanı, SQLite & Ölçeklenebilirlik | **62** | 0 | 4 | 1 | 0 | Parametreli SQL + WAL iyi; `Cache=Shared`, N+1, `/Live` ölçek darboğazı ve PG bağımlılığı var |
| **R3** | Güvenlik, KVKK & Çocuk Gizliliği | **54** | 2 | 5 | 6 | 2 | IDOR/SQLi/PBKDF2 iyi; Stored XSS, KVKK çelişkisi, Takeover, CSV Injection, Rate Limit eksik |
| **R4** | Python Akademi Motoru, Pedagoji & Frontend/UX/A11y | **76** | 0 | 7 | 8 | 2 | 50 görev & AST motoru güçlü; sözlük eksiği, Görev 39, klavye/print/kırık görsel sorunları var |
| **R5** | Test Kapsamı, CI/CD & Canlı Yayın Hazırlığı | **48** | 2 | 2 | 1 | 0 | Non-root Dockerfile & health/logging iyi; ephemeral disk, `.dockerignore`, sığ test kapsamı |
| **R6** | Ampirik Build, Test & Canlı HTTP/UI Doğrulama | **82** | — | — | — | — | Build `0 Hata/0 Uyarı`, `513/513 PASS`, canlı akışlar ve negatif testler doğrulandı |
| **TOPLAM** | **Genel Ağırlıklı Hazırlık Puanı** | **64 / 100** | **4** | **18** | **20** | **5** | **Pilot/Demo için çalışır; okul/production yayını öncesi P0 ve P1 aksiyonları zorunlu** |

> *Not:* Genel ağırlıklı puan R1 (%15), R2 (%15), R3 (%25), R4 (%20), R5 (%15) ve R6 (%10) dağılımıyla hesaplanmıştır.

---

## 3. Çalışma Zamanı & Ampirik Doğrulama Kanıtları (R6)

### 3.1 Derleme ve Otomatik Test Çıktıları
1. **Varsayılan `dotnet build project-a.sln`:** Sandbox içinde NuGet `Restore` ağ/erişim kısıtı ve MSBuild paylaşımlı derleme sunucusu (`MSB5021`) nedeniyle çıkış kodu `1` verdi.
2. **İzole Derleme (`dotnet build project-a.sln --no-restore --disable-build-servers -p:UseSharedCompilation=false -m:1 -v minimal`):**
   - **Çıkış Kodu:** `0` — `ProjectA.Domain`, `ProjectA.Data`, `ProjectA.Services`, `ProjectA.Web` projelerinin tamamı **`0 Uyarı, 0 Hata`** ile derlendi.
3. **Otomatik Test Paketi (`dotnet run --project src/ProjectA.Web/ProjectA.Web.csproj --no-build --no-launch-profile -- --test`):**
   - **Çıkış Kodu:** `0` — **`TOTAL TESTS: 513 | PASSED: 513 | FAILED: 0`**.

### 3.2 Yerel Sunucu Canlı HTTP/UI ve Negatif Güvenlik Testleri (`http://127.0.0.1:5199`)
Sunucu, depo veritabanına dokunmadan geçici `PUSKUL_DB_PATH` üzerinde ayağa kaldırılıp test edilmiş, test sonunda kapatılmıştır (`App_Data/puskul.db` SHA256: `B4EFCF0B4076A0B64D5150E331FBEEDA310EB0B61D378BE6B291514F241149E9` değişmemiştir):

- **Genel Sayfalar & Sağlık Uçları:** `GET /` (`200`), `GET /Home/Privacy` (`200`), `GET /health/live` (`200 Healthy`), `GET /health/ready` (`200 Healthy`), `GET /Academy` (`200`), `GET /Akademi` (`200`), `GET /Academy/Task/1` (`200`), `GET /Academy/Task/50` (`200`), `GET /Academy/Task/999` (`302 -> /Academy`), `GET /Katil` (`200`), `/js/python-academy/levels-ch1.js` (`200`), `/css/site.css` (`200`), `/sw.js` (`200`).
- **Güvenlik Başlıkları:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Content-Security-Policy` mevcut; `Server` başlığı yok.
- **Yetkisiz Erişim & CSRF:** Cookie olmadan tüm `/Ogretmen/*` istekleri `302 -> /Ogretmen/Giris?ReturnUrl=...` döndü. CSRF token'sız `POST /Ogretmen/SinifOlustur`, `POST /Katil`, `POST /Ogretmen/Giris` istekleri **`400 Bad Request`** ile reddedildi.
- **Öğretmen A + Öğrenci Uçtan Uca Akış & Enjeksiyon Probu:**
  - Öğretmen A kayıt/giriş/sınıf oluşturma (`JoinCode=PSK-6GJZ`), `<img src=x onerror=alert(1)>` ve `=1+1` kullanıcı adlarıyla öğrenci katılımı, telemetri (`syntax_error`, `complete`, `logic_error`) ve `/Live` JSON radar (`200 OK`) doğrulandı.
  - Razor HTML görünümlerinde (`ClassroomDetail`, `StudentDetail`, `Leaderboard`, `PrintableReport`, `Certificate`, `BulkCertificates`) `<img ...>` etiketi `&lt;img ...&gt;` olarak kodlandı (DOM XSS oluşmadı; ancak tek tırnaklı JS bağlamı kırılımı `ClassroomDetail.cshtml:425,429` statik analizde doğrulandı).
  - **`GET /Ogretmen/Sinif/1/ExportCsv` (`200`, UTF-8 BOM mevcut) Gerçek Çıktısı:**
    `=1+1;6. Sınıf;0/50;%0;0/15;0/15;0/20;1;0;1;0;0.2;Normal;-;2026-12-12 18:51` — CSV Formül Enjeksiyonu ampirik olarak doğrulandı.
- **Çapraz Öğretmen IDOR Testi (Öğretmen B -> Öğretmen A'nın `Sinif/1` & `Ogrenci/1` Kaynakları):**
  - Tüm GET (`Sinif/1`, `Live`, `ExportCsv`, `ExportJson`, `Rapor`, `Rozetler`, `Sertifikalar`, `Ogrenci/1`, `Sertifika`) ve POST (`Ayarlar`, `Pacing`, `KodYenile`, `Sifirla`, `Sil`) istekleri `302`/`404` ile engellendi; Öğretmen A'nın verisi bozulmadı.
- **Brute-Force / Rate Limit Probu:** Ardışık `15x POST /Ogretmen/Giris` (hatalı parola) ve `15x POST /Katil` (`PSK-ZZZZ`) isteklerinin tamamı **`200 OK`** döndü (`429` yok).
- **Kısıtlı Ortam DataProtection Gözlemi:** `%LOCALAPPDATA%` yazma izni olmayan sandbox ortamında ilk denemede `GET /Katil` ve `GET /Ogretmen/Kayit` `500 Internal Server Error` (`CryptographicException`/`UnauthorizedAccessException`) üretti.

---

## 4. Alan Bazlı Detaylı Bulgular

### R1. Çok Katmanlı Mimari & Kod Kalitesi (`GEMINI.md` Uyumu) — Skor: 74 / 100

**Güçlü Yönler:**
- `project-a.sln:5-12` 4 projeyi (`ProjectA.Domain`, `ProjectA.Data`, `ProjectA.Services`, `ProjectA.Web`) net ayırıyor.
- `ProjectA.Domain` (`ProjectA.Domain.csproj:1-11`) sıfır bağımlılığa sahip saf POCO varlıkları içeriyor.
- `ProjectA.Services` (`ProjectA.Services.csproj:11-14`) ASP.NET Core bağımlılığı taşımıyor; controller'lar (`TeacherController.cs:11-28`, `StudentJoinController.cs:8-18`) yalnızca `Services.Abstractions` arayüzlerini enjekte ediyor.
- C# kodları İngilizce, arayüz/hata metinleri Türkçe olarak disiplinli ayrılmış.

#### R1-1. `ProjectA.Web.csproj` Üzerinden Katman Atlama ve `Program.cs` DI Sızıntısı
- **Önem Derecesi:** `Orta`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/ProjectA.Web.csproj:11-15`, `src/ProjectA.Web/Program.cs:5-8, 34-41`
- **Sorunun Kanıtı / Etkisi:** `GEMINI.md:32` derleyici destekli bağımlılık akışını `ProjectA.Web → ProjectA.Services → ProjectA.Data → ProjectA.Domain` olarak tanımlar. Ancak `ProjectA.Web.csproj:12-14` doğrudan `ProjectA.Domain` ve `ProjectA.Data` projelerine `<ProjectReference>` vermektedir. Bu nedenle `Program.cs:34-41` somut `SqliteConnectionFactory` ve `Sqlite*Repository` sınıflarını, `Tests/UnitTests.cs:7` ve `Tests/LmsTests.cs:5-8` ise Web katmanından doğrudan Data somut sınıflarını çağırmaktadır; derleyici düzeyinde katman ihlali koruması kalkmaktadır.
- **Somut Çözüm Önerisi:** `ProjectA.Data` ve `ProjectA.Services` içinde `DependencyInjection` extension metotları (`AddApplicationServices(string dbPath)`) oluşturun; `ProjectA.Web.csproj` üzerinden doğrudan `ProjectA.Data` (ve DTO'lar ayrıştırıldığında `ProjectA.Domain`) referanslarını kaldırın; `Tests/` sınıflarını ayrı test projesine taşıyın.

#### R1-2. `GEMINI.md` 500+ Satır Mega Dosya Sınırı İhlalleri ve Büyük Servis Metodu
- **Önem Derecesi:** `Orta`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/wwwroot/css/site.css:1-1254`, `src/ProjectA.Web/wwwroot/css/adventure-path.css:1-778`, `src/ProjectA.Web/wwwroot/css/python-academy.css:1-632`, `src/ProjectA.Web/wwwroot/js/python-academy/levels-ch3.js:1-525`, `src/ProjectA.Services/Implementations/ClassroomAnalyticsService.cs:30-177`, `src/ProjectA.Web/Views/Teacher/ClassroomDetail.cshtml:1-466`
- **Sorunun Kanıtı / Etkisi:** `GEMINI.md:12` *"500-1000 satırı aşan mega dosyalardan kaçınılmalıdır"* kuralını koyar. `site.css` **1254 satır** ile 1000 satır üst sınırını; `adventure-path.css` (**778**), `python-academy.css` (**632**) ve `levels-ch3.js` (**525**) 500 satır eşiğini aşmaktadır. Ayrıca `ClassroomAnalyticsService.BuildClassroomReport` tek başına **148 satır** boyunca özet, uyarı, ödev hedefi, zorlanılan görevler ve rozet hesaplarını aynı metotta toplar; `ClassroomDetail.cshtml` (466 satır) 6 ayrı panel modülünü tek view dosyasında tutar.
- **Somut Çözüm Önerisi:** `site.css`'i `tokens.css`, `layout.css`, `components.css` dosyalarına; `levels-ch3.js`'i `levels-ch3-part1.js` / `part2.js`'e; `ClassroomDetail.cshtml`'i `_HeatmapPartial`, `_StudentTablePartial`, `_QrModalPartial` parçalarına bölün. `BuildClassroomReport` içindeki hesaplamaları özel yardımcı metotlara ayırın.

#### R1-3. Eski Sürümden Kalan Ölü Kod, Kırık Rota ve Tutarsız Dokümantasyon
- **Önem Derecesi:** `Orta`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/Views/Home/Privacy.cshtml:38-44, 67`, `src/ProjectA.Web/Views/Shared/Error.cshtml:18`, `src/ProjectA.Web/Views/Shared/_Layout.cshtml:110`, `src/ProjectA.Web/wwwroot/js/canvas-engine.js:1-374`, `src/ProjectA.Web/wwwroot/css/site.css:641-754, 1196-1239`, `src/ProjectA.Web/wwwroot/css/adventure-path.css:198-201, 257-260`, `README.md:6-51`
- **Sorunun Kanıtı / Etkisi:** `Privacy.cshtml:67` ve `Error.cshtml:18` artık olmayan `/Bolum` rotasına (404) link verir. `_Layout.cshtml:110` ve `sw.js:22` her sayfada var olmayan `taskCanvas`/`atolyeCanvas`/`blockGridCanvas` elemanlarını arayan eski `canvas-engine.js`'i yükler; `wwwroot/lib/pixi/pixi.min.js` ve kök `arayuz-prototipleri/` kullanılmaz; `site.css` içinde eski Atölye (`.workshop-*`, `.block-item`) stilleri durur ve `README.md` hâlâ eski 22 görevli yapıyı anlatır.
- **Somut Çözüm Önerisi:** Kırık `/Bolum` bağlantılarını `/Akademi` yapın; ölü `canvas-engine.js`, `pixi.min.js` ve kullanılmayan CSS bloklarını kaldırın; `README.md`'yi güncel 4 katmanlı Python Akademi mimarisine göre yenileyin.

#### R1-4. `TeacherController` Başarı/Hata Sonucu Yoksayma ve Controller İçi JSON/Cookie Sızıntısı
- **Önem Derecesi:** `Orta`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/Controllers/TeacherController.cs:138-144, 197-228, 260-267`, `src/ProjectA.Web/Controllers/StudentJoinController.cs:20-44, 88-103`
- **Sorunun Kanıtı / Etkisi:** `TeacherController.UpdatePacing` (`141-142`) ve `DeleteClassroom` (`264-265`) servisin döndürdüğü `bool` sonucunu kontrol etmeden her koşulda `TempData["PanelSuccess"]` yazar (canlı IDOR testinde `302` ile veri değişmediği halde başarı mesajı üretildiği doğrulanmıştır). Ayrıca `LiveClassroomStatus` ve `GetState` anonim JSON projeksiyonlarını controller içinde kurmakta, `StudentJoinController` ise `IDataProtector` cookie şifreleme/çözme detayını barındırmaktadır.
- **Somut Çözüm Önerisi:** `UpdatePacing` ve `DeleteClassroom` için `false` dönüşünde `TempData["PanelError"]` yazın; `/Live` ve `/api/student/state` için `Services/DTOs` içinde tipli DTO'lar tanımlayın; cookie şifreleme mantığını web katmanı `IStudentCookieService` sınıfına taşıyın.

#### R1-5. Singleton Yaşam Döngüsü ve Tarih Dönüşüm Tekrarı
- **Önem Derecesi:** `Düşük`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/Program.cs:34-49`, `src/ProjectA.Data/Repositories/Sqlite/SqliteClassroomRepository.cs:158,162`, `SqliteStudentProgressRepository.cs:118-119`, `SqliteStudentRepository.cs:107-108`, `SqliteTeacherRepository.cs:62`
- **Sorunun Kanıtı / Etkisi:** Tüm repository ve business servisleri `AddSingleton` olarak kayıtlıdır; gelecekte per-request DB transaction veya scoped bağımlılık eklendiğinde *Captive Dependency* riskine açıktır. 4 SQLite repository'sinin tamamında ISO-8601 `DateTime.Parse` / `.ToString("O")` mantığı kopyalanmıştır.
- **Somut Çözüm Önerisi:** `ISqliteConnectionFactory` ve `IPythonTaskRepository` dışındaki repository/servisleri `AddScoped` yapın; tarih serileştirmesini `SqliteValueConverter` helper'ında toplayın.

---

### R2. Veri Katmanı, SQLite & Ölçeklenebilirlik (ve PostgreSQL Geçişi) — Skor: 62 / 100

**Güçlü Yönler:**
- Her bağlantıda `PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;` ve kurulumda `PRAGMA journal_mode = WAL;` çalışıyor (`SqliteConnectionFactory.cs:32, 46`).
- `Teachers → Classrooms → Students → StudentTaskStats` zincirinde `ON DELETE CASCADE` tanımlı (`SqliteConnectionFactory.cs:70, 80, 98`).
- Tüm sorgular parametreli (`$param`); `RecordEvent` (`SqliteStudentProgressRepository.cs:70-84`) atomik `ON CONFLICT DO UPDATE` upsert kullanıyor.

#### R2-1. `SqliteCacheMode.Shared` ile WAL Modunun Çakışması ve Eksik `synchronous` Ayarı
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Data/Sqlite/SqliteConnectionFactory.cs:19-46`
- **Sorunun Kanıtı / Etkisi:** `SqliteConnectionFactory.cs:23` içinde `Cache = SqliteCacheMode.Shared` ayarlanmıştır. Shared Cache modu WAL'ın eşzamanlı okuma/yazma izolasyonunu devre dışı bırakarak tablo seviyesi kilitlenmelere (`SQLITE_LOCKED`) yol açar; 30+ öğrencinin eşzamanlı telemetri yazımları ile öğretmen okumaları çakışabilir. Ayrıca `PRAGMA synchronous = NORMAL;` ayarlanmadığı için WAL modunda her yazım `fsync` bekler.
- **Somut Çözüm Önerisi:** `Cache = SqliteCacheMode.Shared` satırını kaldırın (varsayılan `Default`) ve kurulum pragma'larına `PRAGMA synchronous = NORMAL;` ekleyin.

#### R2-2. `TeacherController.Dashboard` N+1 Sorgu Problemi, `BuildStudentDetail` Fazla Veri Çekimi ve Eksik İndeks
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/Controllers/TeacherController.cs:94-105`, `src/ProjectA.Services/Implementations/ClassroomAnalyticsService.cs:30-40, 179-190`, `src/ProjectA.Data/Sqlite/SqliteConnectionFactory.cs:56-71`
- **Sorunun Kanıtı / Etkisi:** `Dashboard()` öğretmenin `K` adet sınıfı için döngüde `BuildClassroomReport` çağırır → `1 + 4K` SQLite sorgusu (N+1) ve Dashboard'da kullanılmayan tüm heatmap/rozet nesnelerinin belleğe yüklenmesi. `BuildStudentDetail` ise tek öğrenci detayı için sınıfın **tüm** öğrencilerinin tüm görev statlarını çeker. Ayrıca `Classrooms(TeacherId)` üzerinde indeks yoktur.
- **Somut Çözüm Önerisi:** `CREATE INDEX IF NOT EXISTS IX_Classrooms_TeacherId ON Classrooms(TeacherId) WHERE IsActive = 1;` ekleyin; `Dashboard` için SQL `GROUP BY` özet sorgusu, `BuildStudentDetail` için yalnızca hedef öğrenciye ait `GetByStudentId` sorgusu yazın.

#### R2-3. 30–500 Öğrencili Sınıfta 8 Saniyelik `/Live` Polling ve DOM/JSON Darboğazı
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/wwwroot/js/teacher-live.js:7, 22-69`, `src/ProjectA.Web/Controllers/TeacherController.cs:195-229`, `src/ProjectA.Services/Implementations/ClassroomAnalyticsService.cs:30-177`
- **Sorunun Kanıtı / Etkisi:** 500 öğrencili bir sınıfta her 8 saniyede bir sunucu 500 × 50 = **25.000 `StudentTaskStat` satırını** okuyup tüm rapor/rozet/haritayı yeniden hesaplar ve ~400–600 KB JSON gönderir. İstemci tarafında `teacher-live.js:37-56` her poll cevabında **25.000 kez `document.querySelector('[data-hm-student="..."][data-hm-task="..."]')`** çalıştırır (sekme arka plandayken bile durmaz). Bu durum tarayıcı donmasına ve 512 MB RAM'li Render Free sunucusunda CPU/GC baskısına yol açar.
- **Somut Çözüm Önerisi:** `/Live` endpoint'ine `?sinceUtc=` artımlı (delta) protokolü veya `ETag` ekleyin; `teacher-live.js` açılışta hücreleri bir `Map` içinde indeksleyerek $O(1)$ güncelleme yapın ve `document.visibilitychange` ile sekme gizliyken polling'i durdurun.

#### R2-4. PostgreSQL'e Geçişi Zorlaştıran SQLite-Bağımlı Soyutlama ve Manuel DDL
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Data/Sqlite/ISqliteConnectionFactory.cs:1-9`, `SqliteConnectionFactory.cs:45-135`, `SqliteClassroomRepository.cs:63-82`, `SqliteStudentProgressRepository.cs:70-84`, `SqliteStudentRepository.cs:33-38, 67-77`, `SqliteTeacherRepository.cs:43-52`
- **Sorunun Kanıtı / Etkisi:** `ISqliteConnectionFactory` doğrudan `SqliteConnection`, `Map` metotları ise `SqliteDataReader` kullanır. Sorgular `INTEGER PRIMARY KEY AUTOINCREMENT`, `COLLATE NOCASE`, `last_insert_rowid()`, `0/1` bool ve ISO `TEXT` tarih formatına bağımlıdır; şema güncellemeleri versiyonlanmış migration yerine ad-hoc `PRAGMA table_info` + `ALTER TABLE` ile yapılır (`SqliteConnectionFactory.cs:108-135`).
- **Somut Çözüm Önerisi:** PostgreSQL hedefleniyorsa veri katmanını EF Core (`UseSqlite` / `UseNpgsql`) veya `DbConnection` + `FluentMigrator`/`DbUp` üzerine geçirin; `COLLATE NOCASE` yerine normalize sütun/indeks veya PostgreSQL `CITEXT` kullanın.

#### R2-5. Eşzamanlı İsteklerde Yarış Koşulları (TOCTOU) ve `RecordTelemetry` 3-Bağlantı Maliyeti
- **Önem Derecesi:** `Orta`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Services/Implementations/StudentSessionService.cs:46-68, 128-155`, `TeacherAuthService.cs:36-48`, `ClassroomService.cs:122-138`
- **Sorunun Kanıtı / Etkisi:** `JoinOrResume` ve `Register` önce `SELECT`, sonra `INSERT` yaptığı için aynı anda iki istekte unique constraint violation (`SqliteException` 19) yakalanmaz ve HTTP 500 üretir; `GenerateUniqueJoinCode` 25 deneme sonunda benzersizlik doğrulamadan kod döndürür. `RecordTelemetry` tek olay için 3 ayrı SQLite bağlantısı açar.
- **Somut Çözüm Önerisi:** `SqliteException` (`19`) yakalayıp idempotent/hata dönüşü sağlayın; `RecordTelemetry` içindeki `StudentTaskStats` upsert ve `TouchLastActive` sorgularını tek bağlantı/transaction'da birleştirin.

---

### R3. Güvenlik, KVKK & Çocuk Gizliliği — Skor: 54 / 100

**Güçlü Yönler:**
- Öğretmenler arası IDOR izolasyonu tüm GET/POST aksiyonlarında tutarlı (canlı Öğretmen B testlerinde tüm çapraz erişimler `302`/`404` ile engellendi).
- Tüm SQLite sorguları parametreli (`$param`), `PBKDF2-SHA256` + 16-byte random salt + `FixedTimeEquals` kullanılıyor (`TeacherAuthService.cs:65-90`).
- Global `AutoValidateAntiforgeryTokenAttribute` etkin (canlı CSRF-siz POST testleri `400` döndü), `Students` tablosunda e-posta/TCKN/telefon/doğum tarihi/IP tutulmayarak minimum veri ilkesi gözetilmiş.

#### R3-1. Öğrenci Kullanıcı Adı Üzerinden Öğretmen Panelinde Kalıcı XSS (Stored XSS)
- **Önem Derecesi:** `Kritik`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/Views/Teacher/ClassroomDetail.cshtml:425-432`, `src/ProjectA.Services/Implementations/StudentSessionService.cs:33-34`, `src/ProjectA.Web/Middleware/SecurityHeadersMiddleware.cs:9`
- **Sorunun Kanıtı / Etkisi:** `ClassroomDetail.cshtml:425` ve `429` satırlarında `@s.FullName` doğrudan `onsubmit="return confirm('@s.FullName ...')"` içine basılır. Razor HTML-encoding tek tırnağı `&#x27;` yapsa da HTML5 ayrıştırıcısı öznitelik değerini JS motoruna vermeden önce `&#x27;` karakterini tekrar tek tırnağa (`'`) çözer. `StudentSessionService.cs:33-34` yalnızca uzunluk (2–40) kontrolü yaptığından `');alert(1);//` veya `');fetch('/Ogretmen/...');//` kullanıcı adıyla katılan bir öğrenci, öğretmen sıfırla/sil butonuna bastığında öğretmenin yetkili oturumunda keyfi JS çalıştırır; CSP'deki `'unsafe-inline'` bu saldırıya izin verir. *(Canlı testteki `<img src=x onerror=alert(1)>` payload'u tek tırnak içermediği için string içinde kalmıştır; tehlike tek tırnakla string kırmasıdır.)*
- **Somut Çözüm Önerisi:** Tüm inline `onsubmit="return confirm(...)"` özniteliklerini kaldırıp `data-confirm-message` + harici JS `addEventListener('submit', ...)` yapısına geçin; kullanıcı adlarına karakter beyaz listesi (`^[a-zA-Z0-9çğıöşüÇĞİÖŞÜ _.-]{2,40}$`) ekleyin ve CSP'den `'unsafe-inline'` kaldırın.

#### R3-2. KVKK Aydınlatma Metni (`Privacy.cshtml`) ile Gerçek Veri İşleme Çelişkisi ve Veli/Öğretmen Onayı Eksikliği
- **Önem Derecesi:** `Kritik`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/Views/Home/Privacy.cshtml:17-62`, `src/ProjectA.Web/Views/StudentJoin/Index.cshtml:41-68`, `src/ProjectA.Web/Views/Teacher/Register.cshtml:21-36`, `src/ProjectA.Data/Sqlite/SqliteConnectionFactory.cs:48-100`
- **Sorunun Kanıtı / Etkisi:** `Privacy.cshtml:20,38-43` platformda hesap/kayıt formu olmadığını, kişisel veri toplanmadığını ve veritabanına aktarılmadığını iddia ederken; gerçekte `Teachers` (ad soyad, e-posta, parola özeti) ve `Students`/`StudentTaskStats` (7–14 yaş kullanıcı adı, sınıf düzeyi, son aktiflik, 50 görevlik telemetri) SQLite'ta tutulmakta, çerezlerle izlenmekte ve CSV/JSON olarak dışa aktarılmaktadır. KVKK m.10 veri sorumlusu kimliği, saklama süresi, hukuki sebep ve başvuru yolu eksiktir; veli/okul izni beyanı alınmamaktadır.
- **Somut Çözüm Önerisi:** `Privacy.cshtml` metnini KVKK m.10/11'e göre güncelleyin; `StudentJoin/Index.cshtml`'de gerçek ad-soyad yerine takma ad/rumuz girilmesi uyarısını belirginleştirin; `Register.cshtml` formuna öğretmenin gerekli okul/veli izinlerine sahip olduğuna dair onay kutusu ekleyin.

#### R3-3. Öğrenci Hesap Ele Geçirme (Account Takeover) ve Oturum Taklidi Riski
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Services/Implementations/StudentSessionService.cs:46-58`, `src/ProjectA.Data/Sqlite/SqliteConnectionFactory.cs:83-84`, `src/ProjectA.Data/Repositories/Sqlite/SqliteStudentRepository.cs:29-44`
- **Sorunun Kanıtı / Etkisi:** Yalnızca sınıf kodu + kullanıcı adı + sınıf düzeyi eşleştiğinde (`FindInClassroom`) hiçbir ek doğrulama olmadan mevcut öğrenci kaydı döndürülüp oturum çerezi verilir (`IsJoinOpen = false` iken bile). Akıllı tahtadaki `Leaderboard.cshtml` üzerinden arkadaşının adını gören bir öğrenci `/Katil` ile o öğrencinin hesabını devralabilir; aynı adı taşıyan iki çocuk da birbirinin hesabını ezer.
- **Somut Çözüm Önerisi:** İlk katılımda 4 haneli basit bir öğrenci PIN'i (veya görsel PIN) belirletip hash'leyin veya dönüşlerde cihaz token'ı / öğretmen katılım bileti isteyin; `IsJoinOpen = false` durumunda yeni cihazdan oturum açmayı engelleyin.

#### R3-4. CSV Formula Injection (DDE / Excel Formül Enjeksiyonu)
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Services/Implementations/ReportExportService.cs:19-45, 91-99`
- **Sorunun Kanıtı / Etkisi:** `EscapeCsv` (`91-99`) yalnızca `;`, `"` ve `\n` karakterlerini tırnaklar; `=`, `+`, `-`, `@`, `\t`, `\r` öneklerini nötralize etmez. Canlı doğrulamada `=1+1` kullanıcı adlı öğrencinin `ExportCsv` çıktısında doğrudan `=1+1;6. Sınıf;...` olarak üretildiği kanıtlanmıştır.
- **Somut Çözüm Önerisi:** `EscapeCsv` içinde trim sonrası `=`, `+`, `-`, `@`, `\t`, `\r` ile başlayan değerlerin başına `'` ekleyip çift tırnak içine alın; `\r` karakterini de tırnaklama koşuluna ekleyin.

#### R3-5. Brute-Force, Sınıf Kodu Tahmini ve Telemetri Flood'a Karşı Rate Limiting Eksikliği
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/Program.cs:51-125`, `TeacherController.cs:45-82`, `StudentJoinController.cs:55-70, 106-118`, `ClassroomService.cs:122-138`
- **Sorunun Kanıtı / Etkisi:** Uygulamada `AddRateLimiter`/`UseRateLimiter` veya lockout mekanizması yoktur. Canlı testte ardışık 15 hatalı `/Ogretmen/Giris` ve 15 geçersiz `/Katil` (`PSK-ZZZZ`) isteğinin tamamı `200 OK` döndü (`429` yok). `ClassroomService.cs:137` fallback'te yalnızca 9.000 olasılıklı 4 haneli kod üretmekte; telemetri ucu sınırsız flood'a açıktır.
- **Somut Çözüm Önerisi:** ASP.NET Core Rate Limiting ekleyin (`/Ogretmen/Giris`, `/Ogretmen/Kayit`, `/Katil` ve `/api/telemetry/event` için ayrı politikalar) ve `TeacherAuthService` içine ardışık başarısız denemelerde geçici lockout ekleyin.

#### R3-6. Service Worker (`sw.js`) ile Kimlik Doğrulamalı Sayfaların Önbelleğe Alınması ve Paylaşılan Cihaz Sızıntısı
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/wwwroot/sw.js:65-91`, `TeacherController.cs:84-90`, `StudentJoinController.cs:72-77`, `src/ProjectA.Web/wwwroot/js/progress-manager.js:232-273`
- **Sorunun Kanıtı / Etkisi:** `sw.js:74-90` `/health` dışındaki tüm `navigate` isteklerini (`puskul-python-pwa-v2` cache) önbelleğe alır; paylaşılan bilgisayarlarda çıkış (`/Ogretmen/Cikis`) sonrasında bile öğretmen paneli/öğrenci verileri tarayıcı `CacheStorage` içinde kalır. Ayrıca `LeaveClassroom` `localStorage` (`puskul_python_academy_progress_v1`) ve `sessionStorage` verilerini silmez; `syncCompletedFromServer` sunucu listesini mevcut yerel verinin üzerine ekler ama farkı silmez (öğretmen sıfırlaması istemcide kalır).
- **Somut Çözüm Önerisi:** `sw.js` içinde `/Ogretmen`, `/Katil` ve `/api/` yollarını asla önbelleğe almayın; çıkış işlemlerinde `Cache-Control: no-store` ve storage temizliği uygulayın; aktif sınıf oturumunda `syncCompletedFromServer` sunucu listesini tek otorite kabul etsin.

#### R3-7. İstemci Tarafı Güven: Bölüm Kilidi Atlatma ve Sahte Telemetri/Sertifika Üretimi
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Services/Implementations/StudentSessionService.cs:128-155`, `src/ProjectA.Web/Controllers/AcademyController.cs:24-36`, `src/ProjectA.Web/Controllers/StudentJoinController.cs:106-118`
- **Sorunun Kanıtı / Etkisi:** `AcademyController.Task` öğrencinin sınıfındaki `MaxUnlockedChapter` sınırını kontrol etmez (öğrenci doğrudan `/Akademi/Gorev/50` açabilir). `RecordTelemetry` ise sınıfın `IsActive` olup olmadığını, `TaskId`'nin `MaxUnlockedChapter` içinde kalıp kalmadığını ve `complete` olayının gerçek çözüme dayanıp dayanmadığını doğrulamaz.
- **Somut Çözüm Önerisi:** `RecordTelemetry` ve `AcademyController.Task` içinde aktif sınıf ve `MaxUnlockedChapter` kontrolünü sunucu tarafında zorlayın; `complete` olayları için çözüm slot/kod doğrulaması veya durum geçişi kontrolü ekleyin.

#### R3-8..R3-13 (Orta) ve R3-14..R3-15 (Düşük) Güvenlik & KVKK Bulguları
- **R3-8 [`Orta`] CSP `'unsafe-inline'` Kullanımı (`SecurityHeadersMiddleware.cs:9`, `ClassroomDetail.cshtml:35,425,429,444`, `StudentDetail.cshtml:21`, `Certificate.cshtml:12-13`, `BulkCertificates.cshtml:14`, `PrintableReport.cshtml:13`, `offline.html:87`):** Satır içi `onclick`/`onsubmit` ve `javascript:history.back()` ifadeleri nedeniyle `script-src 'unsafe-inline'` açık bırakılmıştır. **Çözüm:** Olay dinleyicilerini harici JS dosyalarına taşıyıp `'unsafe-inline'` direktifini kaldırın.
- **R3-9 [`Orta`] Çerez `SecurePolicy` Eksikliği, Sınırsız `ForwardedHeaders` ve `AllowedHosts: "*"` (`Program.cs:53-63, 77-82`, `StudentJoinController.cs:38-43`, `TeacherController.cs:131-132`, `appsettings.Production.json:17`):** Çerezlerde `CookieSecurePolicy.Always` yok, `KnownIPNetworks.Clear()/KnownProxies.Clear()` tüm `X-Forwarded-*` başlıklarına güveniyor ve `JoinUrl` `Request.Host` ile üretildiği için Host Header Injection riski var. **Çözüm:** Üretimde `CookieSecurePolicy.Always`, `AllowedHosts` alan adı kısıtı ve güvenilen proxy yapılandırması uygulayın.
- **R3-10 [`Orta`] DataProtection Anahtar Kalıcılığı ve Sunucu Tarafı Oturum İptali Yokluğu (`Program.cs:52-63`, `TeacherController.cs:84-90`):** Geçici anahtarlar restart'ta ve sandbox gibi kısıtlı ortamlarda (`500 CryptographicException`) sorun çıkarır; `Logout` 7 günlük stateless cookie'yi sunucuda iptal etmez. **Çözüm:** `PersistKeysToFileSystem` + `SetApplicationName` ve `ITicketStore`/`SessionVersion` ekleyin.
- **R3-11 [`Orta`] Zayıf Parola Politikası, DoS Riski ve Zamanlama/E-posta Numaralandırma (`TeacherAuthService.cs:27-37, 51-61`, `Register.cshtml:32-33`):** Min 6 karakter (üst sınır yok → uzun parolada PBKDF2 CPU DoS), zayıf `@` e-posta kontrolü ve `teacher == null` iken PBKDF2 atlanmasıyla timing side-channel. **Çözüm:** Min 10 / maks 128 karakter parola, `MailAddress` doğrulaması ve `teacher == null` durumunda dummy PBKDF2 doğrulaması.
- **R3-12 [`Orta`] Telemetride `[IgnoreAntiforgeryToken]` (`StudentJoinController.cs:106`, `student-telemetry.js:87-102`):** Derinlemesine savunma için CSRF token başlığı (`RequestVerificationToken`) gönderilip `[IgnoreAntiforgeryToken]` kaldırılmalıdır.
- **R3-13 [`Orta`] KVKK m.11 Öğretmen Hesabı Silme & Yetim Öğrenci Çerezi Temizliği Eksikliği (`TeacherController.cs`, `StudentJoinController.cs:85-86`):** Öğretmenin kendi hesabını tamamen silme aksiyonu yok; öğretmen tarafından silinen öğrencinin tarayıcısındaki `puskul_student_session` çerezi `GetState` içinde silinmiyor. **Çözüm:** `POST /Ogretmen/HesapSil` ekleyin ve `state == null` olduğunda çerezi temizleyin.
- **R3-14 [`Düşük`] PBKDF2 İterasyon Sayısı (`TeacherAuthService.cs:13`, `100_000`) & İstemci Kilidi (`progress-manager.js:106-112`):** OWASP güncel önerisi olan `600_000` iterasyona kademeli yükseltme ve `puskul_unlock_all` anahtarının sunucu pacing ile sınırlandırılması önerilir.
- **R3-15 [`Düşük`] Yanıltıcı Başarı Mesajı ve Kırık Link/Görsel (`TeacherController.cs:138-144, 261-267`, `Privacy.cshtml:67`, `Error.cshtml:18`, `BulkCertificates.cshtml:29`):** R1-3 ve R1-4 ile aynı düzeltmeler uygulanmalıdır.

---

### R4. Python Akademi Motoru, Pedagoji & Frontend/UI/UX/Erişilebilirlik — Skor: 76 / 100

**Güçlü Yönler:**
- 50 görevin tamamı (`levels-ch1..3.js` 1–15 `if/elif/else`, 16–30 `for`, 31–50 `if + for`) C# (`InMemoryPythonTaskRepository.cs:24-182`) ile tam uyumlu ve tanımlı `solution` ile `PythonAstRunner` üzerinde %100 çözülebilir durumda.
- `python-ast-runner.js` sıfır `eval()`, `maxSteps = 200` sonsuz döngü koruması, `runToken` iptali ve satır içi canlı değerlendirme rozetleri (`i = 0`, `True ✓`, `False ✗`) sunuyor.
- `python-slot-editor.js` HTML5 DnD yerine `pointerdown/move/up` + tek dokunuşla doldurma (`dist < 8`), 20 adımlı Undo ve girinti çizgileriyle tablet/dokunmatik deneyimini destekliyor.

#### R4-1. Toplu Sertifika Sayfasında Kırık Mascot Görseli (`~/images/mascot.png`)
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/Views/Teacher/BulkCertificates.cshtml:29`
- **Sorunun Kanıtı / Etkisi:** `wwwroot/images/mascot.png` mevcut değil (tüm görseller `wwwroot/img/` altında; `Certificate.cshtml:18` doğru olarak `~/img/firca-yuz.svg` kullanır). Toplu sertifikada kırık görsel ikonu çıkar.
- **Somut Çözüm Önerisi:** `BulkCertificates.cshtml:29` yolunu `~/img/firca-yuz.svg` olarak düzeltin.

#### R4-2. `sari_karo()` ve `mor_karo()` Sensörlerinin Sözlükten Eksik Olması + Boş `for` Mesajı Hatası
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/wwwroot/js/python-academy/python-code-glossary.js:7-33, 84-93, 113-115`
- **Sorunun Kanıtı / Etkisi:** 18 görevde (5–8, 11–13, 15, 35–40, 45–46, 49–50) kullanılan `sari_karo()` ve `mor_karo()` `TOKEN_MAP` ve `CONDITION_PHRASES` içinde tanımlı değil (bunun yerine kullanılmayan `yol_acik()`, `sag_acik()`, `sol_acik()`, `not duvar_var()` ölü anahtarları duruyor). Bu nedenle çipler açıklamasız kalır ve `💬 Anlam` modunda Türkçe yerine ham fonksiyon adı görünür. Ayrıca Görev 21, 28, 30, 36, 50'de `for` slotu boşken `satır 113-115` tetiklenir ve `"if / elif / else yerleştir"` şeklinde yanlış ipucu gösterir.
- **Somut Çözüm Önerisi:** `sari_karo()` ve `mor_karo()` çeviri/ikonlarını ekleyin, ölü token'ları temizleyin ve `resolvedParts.some(p => p.text === 'in')` kontrolüyle boş `for` slotu için doğru Türkçe yönerge gösterin.

#### R4-3. Slot Editöründe Klavye Erişilebilirliği Eksikliği ve Yeniden Render Odak Kaybı
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/wwwroot/js/python-academy/python-slot-editor.js:271-278, 317-361, 395-397, 446-453`
- **Sorunun Kanıtı / Etkisi:** Boş slotlara `role="button"` ve `tabindex="0"` verilmesine karşın tıklama/klavye dinleyicisi bağlanmamıştır; klavye kullanıcısı çoklu boş slotlarda hedef seçemez; `render()` her seferinde `textContent = ''` yaptığı için odak `document.body`'ye düşer; boş slot emojileri `aria-hidden="true"` değildir.
- **Somut Çözüm Önerisi:** Seçili parça/slot durumu ekleyin, `render()` sonrası odağı geri yükleyin, emojileri `aria-hidden="true"` yapın ve slotlara açıklayıcı `aria-label` ekleyin.

#### R4-4. Tek Varyantlı Seviye Tasarımı ve 39. Görevde Yanlış-Pozitif Kazanma Açığı
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/wwwroot/js/python-academy/levels-ch1.js:205-342`, `src/ProjectA.Web/wwwroot/js/python-academy/levels-ch3.js:196-220`
- **Sorunun Kanıtı / Etkisi:** Görev 39'da sarı karo `[2, 1]` önünde `[3, 1]` duvarı olduğundan çeldirici `duvar_var()` ile de bölüm kazanılmaktadır. Görev 9–13'te yalnızca tek `variant` olduğu için `else` ve `elif` dalları hiç çalışmaz (ölü dal).
- **Somut Çözüm Önerisi:** Görev 39 duvar konumunu `sari_karo()` kullanımını zorunlu kılacak şekilde düzeltin; Görev 9–13'e `else`/`elif` dallarını test eden çoklu `variants` ekleyin.

#### R4-5. `Privacy.cshtml` Kırık `/Bolum` Rotası (`404`)
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/Views/Home/Privacy.cshtml:67`
- **Sorunun Kanıtı / Etkisi:** Eski `/Bolum` rotasına giden link 404 verir. **Somut Çözüm:** `/Akademi` olarak güncelleyin.

#### R4-6. Isı Haritasında Yüzlerce Etiketsiz Boş Bağlantı ve Klavye Tuzağı
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/Views/Teacher/ClassroomDetail.cshtml:317-327`, `src/ProjectA.Web/wwwroot/js/teacher-live.js:48-55`
- **Sorunun Kanıtı / Etkisi:** 30 öğrencili sınıfta 1.500 adet metinsiz ve `aria-label`'sız `<a>` elemanı klavye tab tuzağı yaratır; `teacher-live.js` canlı güncellemede durum metnini güncellemez.
- **Somut Çözüm Önerisi:** Hücreleri bağlantı yerine `role="img" aria-label="..."` ile `<span>` olarak render edin (öğrenci adı zaten linktir) ve `teacher-live.js` içinde `aria-label` bilgisini de güncelleyin.

#### R4-7. Yazdırma / PDF Çıktısında 11 Sütunlu Tablo Taşması ve Sertifika Sayfa Düzeni Eksikleri
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/wwwroot/css/teacher-panel.css:312-333`, `PrintableReport.cshtml:30-64`, `BulkCertificates.cshtml:10-55`
- **Sorunun Kanıtı / Etkisi:** `PrintableReport` 11 sütunu A4 dikey çıktıda sağdan taşar (`@page`, küçültülmüş font, `tr { break-inside: avoid }` yok); sertifikalarda `print-color-adjust: exact` olmadığı için gradyan çerçeveler yazdırmada silinir.
- **Somut Çözüm Önerisi:** `@media print` içine `@page { margin: 10mm; }`, `print-color-adjust: exact`, `tr { break-inside: avoid; }` ve sıkıştırılmış tablo fontu ekleyin.

#### R4-8..R4-15 (Orta) ve R4-16..R4-17 (Düşük) Pedagoji & Frontend Bulguları
- **R4-8 [`Orta`] Slot Editöründe Tür Eşleşmesi Yok (`python-slot-editor.js:116-134, 249-268`):** Uyumsuz renk/tür parçası boşluğa düşebiliyor (`kind` kontrolü yok). **Çözüm:** `slot.kind === item.kind` zorunluluğu ve renkli uyarı sesi/mesajı.
- **R4-9 [`Orta`] AST Runner Kenar Durumları & Yarış Koşulu (`python-ast-runner.js:58-95, 210-211`):** `if`/`elif`/`else` boş gövdeyi reddetmez, `maxDepth` sınırı yoktur ve `run()` sonundaki `isRunning = false` `token === this.runToken` kontrolü olmadan çalışır. **Çözüm:** Boş gövde ve `depth > 20` kontrolü ile token koruması ekleyin.
- **R4-10 [`Orta`] PWA `sw.js` Eksik Ön-Önbellek (`sw.js:9-37`):** `python-code-glossary.js` ve `student-telemetry.js` `PRECACHE_ASSETS` listesinde eksik. **Çözüm:** Listeye ekleyip `CACHE_VERSION` artırın.
- **R4-11 [`Orta`] Akademi Haritasında Mobil Duyuru Şeridi Çakışması (`Academy/Index.cshtml:37-42`, `student-telemetry.js:47-50`):** Dar mobilde duyuru şeridi `"◀ Ana Sayfa"` butonunun üzerine biniyor ve `.classroom-announcement-bar` stili sayfada yüklü değil. **Çözüm:** Mobilde `top: 64px` konumu ve `site.css` içinde sınıf stili tanımlayın.
- **R4-12 [`Orta`] Modallarda Odak Yönetimi / `Escape` Eksikliği & Retry'ın Kodu Silmesi (`Task.cshtml:141-182`, `python-academy-controller.js:99-102, 297-298`, `qr-generator.js:194-205`):** Modal açılışında odak taşınmıyor, `Escape` kapatmıyor ve `#celebrationRetryBtn` `window.location.reload()` ile çocuğun kodunu sıfırlıyor. **Çözüm:** Odak/Escape yönetimi ve reload yerine `world.reset(false)` kullanın.
- **R4-13 [`Orta`] WCAG Kontrast ve Mobil Dokunma Hedefi İhlalleri (`python-academy.css:286,387`, `site.css:223-226, 1041-1046`, `home.css:112`):** Turuncu buton/token üzerinde beyaz metin ~2.15:1–3.66:1 kontrastta kalıyor; mobilde `.task-header-btn` `38px`'e düşüyor. **Çözüm:** `#B45309`/`#92400E` koyu turuncu veya koyu metin (`#1E1B4B`) ve `44px` minimum hedef.
- **R4-14 [`Orta`] Mega CSS/JS Dosyaları & Ölü Stiller:** R1-2 ve R1-3 ile aynı kapsamda düzeltilmelidir.
- **R4-15 [`Orta`] Görev Ekranında `puskul:student-state-synced` Dinlenmemesi (`python-academy-controller.js:135-153`, `progress-manager.js:234-256`):** Yeni cihazda doğrudan görev açıldığında kilit nav durumu güncellenmiyor. **Çözüm:** Olay dinleyicisi ve sunucu tarafı pacing kontrolü ekleyin.
- **R4-16 [`Düşük`] Bölüm 2 → Bölüm 3 İç İçe Döngü Süreklilik Kopukluğu (`levels-ch2.js:311-360`):** Görev 29–30'daki iç içe `for`, Görev 31–50'de hiç tekrar kullanılmıyor. **Çözüm:** Bölüm 3'e 1–2 iç içe `for + if` görevi ekleyin.
- **R4-17 [`Düşük`] Sertifika Altbilgi/Sütun Sırası & Tanımsız CSS Sınıfları (`BulkCertificates.cshtml:1-5, 43-52`, `ClassroomDetail.cshtml:54,65,384`, `Login.cshtml:21`):** `HideFooter`, sütun sırası, `.live-dot` `visually-hidden` metni ve tanımsız `btn-outline-indigo`/`space-y-3` sınıflarını düzeltin.

---

### R5. Test Kapsamı, CI/CD & Canlı Yayın Hazırlığı — Skor: 48 / 100

**Güçlü Yönler:**
- Multi-stage non-root `Dockerfile:1-21` (`USER $APP_UID`), `/health/live` & `/health/ready` (`Program.cs:110-118`), `ForwardedHeaders`, JSON console loglama (`appsettings.Production.json:7-15`) ve CI'da `dotnet list ... --vulnerable` (`.github/workflows/ci.yml:37-38`) mevcut.

#### R5-1. Ephemeral Diskte Veritabanı ve DataProtection Anahtar Kaybı + Non-Root Dizin İzni
- **Önem Derecesi:** `Kritik`
- **Dosya Yolu ve Satır Aralığı:** `Dockerfile:14-21`, `render.yaml:1-11`, `src/ProjectA.Web/Program.cs:35-37, 52-63`
- **Sorunun Kanıtı / Etkisi:** `render.yaml:5` `plan: free` üzerinde kalıcı disk tanımlamıyor; her deploy/restart sırasında `puskul.db` silinir. `Program.cs:52` `PersistKeysToFileSystem` kullanmadığı için restart'ta tüm öğretmen/öğrenci oturum çerezleri geçersizleşir (ve kısıtlı kullanıcı profillerinde canlı doğrulamada `500 CryptographicException` gözlemlenmiştir). `Dockerfile:19-20` `/app/App_Data` dizini için non-root `$APP_UID` sahipliği vermeden kullanıcı değiştiriyor (`SQLITE_CANTOPEN` riski).
- **Somut Çözüm Önerisi:** Kalıcı disk veya harici PostgreSQL bağlayın; `Dockerfile`'da `/data/App_Data` ve `/data/keys` için `chown -R $APP_UID:$APP_UID` yapın; `AddDataProtection().PersistKeysToFileSystem(...)` yapılandırın.

#### R5-2. `.dockerignore` İçinde `App_Data/` Hariç Tutulmamış (Yerel Veritabanı Sızıntısı)
- **Önem Derecesi:** `Kritik`
- **Dosya Yolu ve Satır Aralığı:** `.dockerignore:1-15`, `Dockerfile:10-11`
- **Sorunun Kanıtı / Etkisi:** Depoda `App_Data/puskul.db`, `-shm`, `-wal` bulunmasına rağmen `.dockerignore` `App_Data/` klasörünü dışlamadığı için `COPY . .` yerel test veritabanını Docker imajına kopyalar.
- **Somut Çözüm Önerisi:** `.dockerignore` dosyasına `**/App_Data/` ve `*.db*` ekleyin.

#### R5-3. Standart Test Altyapısı Yokluğu, Şişirilmiş Assert Sayısı ve Eksik Kritik Senaryolar
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/Program.cs:14-18`, `src/ProjectA.Web/Tests/UnitTests.cs:13-164`, `src/ProjectA.Web/Tests/LmsTests.cs:14-212`
- **Sorunun Kanıtı / Etkisi:** Testler production web binary'si içine gömülü `--test` runner'ı ile çalışır. Toplam 514 assert'in (`513` raporlanan PASS + 1 özet) **400'ü** görev metadata döngüsü (`UnitTests.cs:49-64`), **39'u** `File.Exists`/`Directory.Exists` kontrolüdür (`UnitTests.cs:101-134`, `LmsTests.cs:177-190`). **Kapsanmayan kritik senaryolar:** (1) `WebApplicationFactory` ile HTTP/Controller/Auth/CSRF/Export/HealthCheck testleri (sıfır), (2) çapraz öğretmen IDOR ve XSS/CSV injection negatif testleri, (3) eşzamanlı SQLite yazma/yarış testleri, (4) JS `PythonAstRunner` üzerinde 50 görevin gerçek çözüm doğrulaması ve Playwright E2E testleri.
- **Somut Çözüm Önerisi:** Ayrı `tests/ProjectA.UnitTests` ve `tests/ProjectA.IntegrationTests` (xUnit + `WebApplicationFactory`) projeleri kurun; `ProjectA.Web/Tests` kodunu production binary'den çıkarın; Node/Playwright ile 50 görev + slot editörü E2E testleri ekleyin.

#### R5-4. `/health/ready` Veritabanı Kontrolü Yapmıyor, `ILogger` Yok ve Sınırsız `ForwardedHeaders`
- **Önem Derecesi:** `Yüksek`
- **Dosya Yolu ve Satır Aralığı:** `src/ProjectA.Web/Program.cs:77-85, 110-118`, `src/ProjectA.Web/HealthChecks/CurriculumHealthCheck.cs:6-27`
- **Sorunun Kanıtı / Etkisi:** `/health/ready` yalnızca bellek içi müfredat kontrolü yapıyor; SQLite erişilemez olsa bile `200 Healthy` döner. Servis ve controller'larda `ILogger` çağrısı hiç yoktur (başarısız giriş/flood izlenemez); `KnownIPNetworks.Clear()/KnownProxies.Clear()` `X-Forwarded-For` spoofing'ine açıktır.
- **Somut Çözüm Önerisi:** `SqliteHealthCheck` (`SELECT 1;`) ekleyin; güvenlik/hata olayları için structured `ILogger` loglaması ve `ForwardedLimit = 1` + proxy kısıtı uygulayın.

#### R5-5. CI/CD Pipeline (`.github/workflows/ci.yml`) Eksikleri
- **Önem Derecesi:** `Orta`
- **Dosya Yolu ve Satır Aralığı:** `.github/workflows/ci.yml:1-49`
- **Sorunun Kanıtı / Etkisi:** `Dockerfile` build/smoke testi, `dotnet format --verify-no-changes`, kod kapsamı (coverage), JS testleri, NuGet önbellekleme ve `--vulnerable` çıktısını kırıcı (fail) hale getiren kontrol eksiktir.
- **Somut Çözüm Önerisi:** Docker build + `/health/ready` smoke adımı, format/coverage/JS test adımları ve zafiyet kapısı ekleyin.

---

## 5. Öncelikli Aksiyon Planı (P0 / P1 / P2)

| Öncelik | Kategori | Yapılacak Aksiyon | İlgili Bulgular |
|---|---|---|---|
| **P0 (Acil — Yayın Öncesi Engel)** | Güvenlik / XSS | `ClassroomDetail.cshtml:425,429,444` satır içi `onsubmit` ifadelerini kaldır (`data-confirm-message` + harici JS); kullanıcı adına karakter beyaz listesi ekle; CSP `'unsafe-inline'` kaldır | R3-1, R3-8 |
| **P0 (Acil — Hukuki/KVKK)** | KVKK / Gizlilik | `Privacy.cshtml` metnini gerçek SQLite LMS veri akışıyla uyumlu yaz, kırık `/Bolum` linkini `/Akademi` yap; kayıt/katılım formlarına takma ad uyarısı + veli/okul izin onayı ekle | R3-2, R1-3, R4-5 |
| **P0 (Acil — Veri Kalıcılığı)** | DevOps / Container | `.dockerignore` içine `**/App_Data/` ve `*.db*` ekle; `render.yaml`/`Dockerfile` üzerinde kalıcı disk + non-root `chown` + `PersistKeysToFileSystem` yapılandır | R5-1, R5-2, R3-10 |
| **P1 (Yüksek — İlk Sprint)** | Güvenlik & Bütünlük | `ReportExportService.EscapeCsv` formül nötralizasyonu; `/Ogretmen/Giris`, `/Katil`, `/api/telemetry/event` Rate Limiting; öğrenci katılımına PIN/cihaz koruması; sunucu `MaxUnlockedChapter` doğrulaması | R3-3, R3-4, R3-5, R3-7 |
| **P1 (Yüksek — PWA & Performans)** | Veri & Ölçek | `sw.js`'de `/Ogretmen`, `/Katil`, `/api/` cache'lemeyi kapat; `SqliteCacheMode.Shared` kaldır + `synchronous=NORMAL`; `Dashboard` N+1 kaldır + `IX_Classrooms_TeacherId`; `/Live` delta + `Map` cache | R3-6, R2-1, R2-2, R2-3 |
| **P1 (Yüksek — Pedagoji & A11y)** | Eğitim & UI/UX | `BulkCertificates.cshtml:29` görsel yolunu düzelt; `sari_karo()`/`mor_karo()` sözlüğe ekle; Görev 39 duvarı + çoklu varyantlar; slot editörü klavye/odak; Heatmap `<a>` tuzağı & PDF print düzeltmeleri | R4-1..R4-7 |
| **P2 (Orta — Sağlamlaştırma)** | Mimari, Test & Gözlem | `ProjectA.Web` katman referans sızıntısını temizle; 500+ satır CSS/JS/View parçala; xUnit + `WebApplicationFactory` + Playwright E2E kur; `SqliteHealthCheck`, `ILogger`, `CookieSecurePolicy.Always`, `AllowedHosts`, `HesapSil` | R1-1..R1-5, R2-4, R2-5, R3-9..R3-15, R4-8..R4-17, R5-3..R5-5 |
