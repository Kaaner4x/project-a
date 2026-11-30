# 🗄️ Veri Yönetimi, PostgreSQL/Dapper Hazırlığı ve Ölçeklenebilirlik Raporu

**Proje:** Püskül / Ritmik Kodlar (ASP.NET Core .NET 10 MVC)  
**Denetim Kapsamı:** `Models/TaskModel.cs`, `wwwroot/js/progress-manager.js`, `project-a.csproj`, `appsettings.json`, `appsettings.Development.json`, `Program.cs`, `proje_tasarim_dokumani.md`  
**Rol:** Backend Architect Denetçisi

---

## 📋 1. Yönetici Özeti

Uygulama şu an **tamamen veritabanısız (DB-less)**, sunucu tarafında **stateless in-memory katalog** ve istemci tarafında **`sessionStorage`** tabanlı geçici ilerleme modeliyle çalışmaktadır. Bu yapı MVP geliştirme hızını artırsa da, canlı eğitim kullanımı için **3 kritik veri ve ölçeklenebilirlik boşluğu** barındırmaktadır:

1. **Veri Kaybı Riski (`sessionStorage`):** `wwwroot/js/progress-manager.js:14,45,136` öğrenci ilerlemesini `localStorage` yerine `sessionStorage` içinde saklamaktadır. Çocuk tarayıcı sekmesini kapattığında tüm tamamlama ve yıldız verisi silinir (tasarım dokümanındaki `proje_tasarim_dokumani.md:12` PWA `LocalStorage` hedefiyle çelişmektedir).
2. **PostgreSQL + Dapper Altyapısı Yalnızca Yorum Satırında:** `project-a.csproj:11-16` içinde `Dapper 2.1.66` ve `Npgsql 9.0.3` yorum satırındadır; bağlantı dizesi (`appsettings.json`), `NpgsqlDataSource` DI kaydı, migration aracı, health check ve API uç noktaları henüz oluşturulmamıştır.
3. **Sert Kodlanmış (Hardcoded) İlerleme Sınırları ve Kilit Devre Dışı:** `progress-manager.js:68-70` tüm görevleri kilitsiz (`return true`) döndürmekte, `L79-88` ve `L104-105` bölüm sınırlarını (`1..10`, `11..22`) istemcide sabit kodlamaktadır.

---

## 🔄 2. Mevcut Durum Yönetimi (State Management) Analizi

### 2.1. Sunucu Tarafı: In-Memory Statik Katalog
- **Konum:** `Models/TaskModel.cs:26-445`
- **Çalışma Şekli:** 22 görev uygulama başlangıcında bellekte tek bir `private static readonly List<TaskModel> Tasks` (L28) içinde tutulur.
- **Güçlü Yönler:**
  - Sıfır I/O gecikmesi (~mikrosaniye okuma süresi).
  - Sunucu tarafında kullanıcı oturumu (`ISession` vb.) tutulmadığı için uygulama şu an **stateless** yapıdadır ve yatay ölçeklemeye (multi-instance) engel oluşturmaz.
- **Sınırlılıklar:**
  - Müfredat güncellemesi veya yeni görev eklenmesi için kod değişikliği + yeniden derleme + yeniden dağıtım (redeploy) gerekir.
  - Öğretmenlerin sınıf bazlı ilerleme görmesi, analitik toplaması veya çocukların farklı cihazlardan (okul tableti ↔ ev bilgisayarı) devam etmesi mümkün değildir.

### 2.2. İstemci Tarafı: `ProgressManager` (`wwwroot/js/progress-manager.js`)
- **Konum:** `wwwroot/js/progress-manager.js:1-157`
- **Depolama Anahtarı:** `puskul_session_progress` (L6), format: `{ completed: number[], celebrated: number[] }` (L16-28).

| Satır Referansı | Bulgu | Risk Seviyesi | Açıklama |
|---|---|---|---|
| `progress-manager.js:14,45,136,148` | `sessionStorage` kullanımı | 🔴 **Kritik** | Sekme veya tarayıcı kapandığında çocuğun tüm emeği sıfırlanır. `proje_tasarim_dokumani.md:12` ile çelişiyor. |
| `progress-manager.js:68-70` | `isTaskUnlocked(taskId) { return true; }` | 🟠 **Yüksek** | Geliştirme kolaylığı için kilit mantığı kapatılmış; pedagojik sıralı ilerleme (scaffolding) devrede değil. |
| `progress-manager.js:78-112` | Sabit görev aralıkları (`1..10`, `11..22`) | 🟠 **Yüksek** | Sunucudaki `TaskRepository` ile istemci arasında veri kontratı yok; 3. bölüm eklendiğinde istemci mantığı bozulur. |
| `progress-manager.js:16-28` | Kısıtlı veri şeması | 🟡 **Orta** | Deneme sayısı, geçen süre, ipucu kullanımı ve Serbest Atölye (`Workshop`) projeleri saklanmıyor. |
| `progress-manager.js:12-32` | İyi savunmacı ayrıştırma (defensive parsing) | 🟢 **Güçlü Yön** | `try/catch` ve `Number.isInteger(n) && n > 0` filtrelemesi ile bozuk JSON/storage verisine karşı koruma sağlanmış. |

---

## 🐘 3. PostgreSQL + Dapper Hazırlık Değerlendirmesi

### 3.1. Paket ve Sürüm İncelemesi (`project-a.csproj:11-16`)
```xml
<!-- İleride PostgreSQL ve Dapper kullanımı için hazır paket tanımları:
<ItemGroup>
  <PackageReference Include="Dapper" Version="2.1.66" />
  <PackageReference Include="Npgsql" Version="9.0.3" />
</ItemGroup>
-->
```
- **Dapper (`2.1.66`):** Hafif, yüksek performanslı mikro-ORM seçimi projenin okuma ağırlıklı ve basit ilişkisel yapısıyla (`proje_tasarim_dokumani.md:94`) son derece uyumludur.
- **Npgsql (`9.0.3`) vs .NET 10 (`project-a.csproj:4`):** `Npgsql 9.0.3` .NET 9 dönemine aittir. Veritabanına geçilirken `.NET 10` ile tam uyumlu güncel **Npgsql 10.x** sürümüne yükseltilmesi ve modern **`NpgsqlDataSource`** (pooled data source + JSONB/multiplexing desteği) API'sinin kullanılması önerilir.

### 3.2. Yapılandırma ve Operasyonel Hazırlık Boşlukları
- **`appsettings.json:1-9` & `appsettings.Development.json:1-8`:**
  - `ConnectionStrings` bölümü tanımlı değil.
  - `AllowedHosts: "*"` (`appsettings.json:8`) canlı ortamda belirli alan adlarıyla sınırlandırılmalı.
  - Secret yönetimi (`dotnet user-secrets`, ortam değişkenleri `ConnectionStrings__DefaultConnection`) yapılandırılmamış.
- **Migration Aracı Eksikliği:** Dapper, EF Core gibi yerleşik migration mekanizmasına sahip değildir. Şema sürümlemesi için **DbUp** (SQL-first, çok hafif) veya **FluentMigrator** eklenmelidir.
- **Konteynerizasyon Eksikliği:** `proje_tasarim_dokumani.md:92`'de Docker & Docker Compose hedeflenmesine rağmen repoda `Dockerfile` ve PostgreSQL servisini ayağa kaldıran `docker-compose.yml` henüz bulunmamaktadır.
- **Health Checks Eksikliği:** `Program.cs` içinde `/health/live` ve `/health/ready` (`AspNetCore.HealthChecks.NpgSql`) uç noktaları yoktur.

---

## 🗺️ 4. Veritabanı ve API Geçiş Mimarisi (Migration Blueprint)

### 4.1. "Sıfır Bariyer" İlkeli Hibrit Veri Modeli
`proje_tasarim_dokumani.md:12` gereği 7-14 yaş arası çocuklardan kayıt/e-posta/şifre istenmemelidir. Bu nedenle **Anonim Cihaz Profili (`learner_profiles`)** yaklaşımı önerilir:
- İlk ziyarette istemci bir `UUID` oluşturur (veya sunucu `HttpOnly` anonim çerez / `localStorage` token üretir).
- Çevrimdışı (PWA) durumda ilerleme `localStorage` / `IndexedDB` üzerinde tutulur; internet bağlantısı olduğunda arka planda sunucuya senkronize edilir.
- İleride okul/öğretmen senaryosu geldiğinde öğrenci yalnızca 6 haneli bir **Sınıf Kodu + Takma Ad** girerek profilini sınıfa bağlayabilir (Kişisel Veri / PII toplamadan KVKK uyumu).

### 4.2. Önerilen PostgreSQL İlişkisel Şeması

```mermaid
erDiagram
    CHAPTERS ||--o{ TASKS : contains
    LEARNER_PROFILES ||--o{ TASK_PROGRESS : records
    TASKS ||--o{ TASK_PROGRESS : tracked_in
    LEARNER_PROFILES ||--o{ WORKSHOP_PROJECTS : creates

    CHAPTERS {
        int id PK
        varchar slug UK
        varchar title
        text description
        varchar biome_key
        int sort_order
        boolean is_active
    }

    TASKS {
        int id PK
        int chapter_id FK
        int sort_order
        varchar title
        varchar subtitle
        varchar concept
        varchar concept_badge
        varchar icon
        varchar color_theme
        varchar bg_gradient
        text description
        text instruction
        text sound_info
        text pedagogic_outcome
        text hint
        jsonb config_json
    }

    LEARNER_PROFILES {
        uuid id PK
        varchar nickname
        varchar class_code
        timestamptz created_at
        timestamptz last_seen_at
    }

    TASK_PROGRESS {
        bigint id PK
        uuid learner_id FK
        int task_id FK
        varchar status
        int attempts_count
        int hints_used
        int duration_ms
        timestamptz completed_at
    }

    WORKSHOP_PROJECTS {
        uuid id PK
        uuid learner_id FK
        varchar title
        jsonb blocks_json
        timestamptz created_at
        timestamptz updated_at
    }
```

**Kritik İndeks Önerileri:**
- `UNIQUE INDEX uq_task_progress_learner_task ON task_progress (learner_id, task_id);` (Idempotent `INSERT ... ON CONFLICT DO UPDATE` için zorunlu)
- `INDEX idx_tasks_chapter_sort ON tasks (chapter_id, sort_order);`
- `INDEX idx_learner_profiles_class_code ON learner_profiles (class_code) WHERE class_code IS NOT NULL;`

### 4.3. Önerilen API Kontratları (REST / Minimal API)

| Yöntem & Uç Nokta | Amaç | Notlar |
|---|---|---|
| `GET /api/v1/curriculum` | Tüm aktif bölüm ve görev meta verilerini döner | `ETag` + `Cache-Control: public, max-age=3600`; istemcideki hardcoded `1..10`, `11..22` sınırlarını kaldırır. |
| `POST /api/v1/learners/anonymous` | Anonim öğrenci profili (`UUID`) oluşturur | Rate-limited; PII içermez. |
| `GET /api/v1/progress` | Öğrencinin tamamlanan görevlerini ve yıldızlarını getirir | `X-Learner-Token` veya `HttpOnly` çerez ile. |
| `POST /api/v1/progress/complete` | Tekil görev tamamlama kaydı (`taskId`, `attempts`, `durationMs`) | PostgreSQL `ON CONFLICT DO UPDATE` ile idempotent. |
| `POST /api/v1/progress/sync` | Çevrimdışı (PWA) biriken tamamlamaları toplu senkronize eder | Sunucu ve istemci kümelerinin birleşimi (union merge) ile çakışma çözümü. |
| `GET / POST /api/v1/workshop/projects` | Serbest Atölye blok dizilimlerini (`JSONB`) kaydetme/listeleme | Maksimum payload boyutu (ör. 64 KB) ve şema doğrulaması ile. |

### 4.4. Dapper Veri Erişim İlkeleri
- **`NpgsqlDataSource` Singleton Kaydı:** `builder.Services.AddNpgsqlDataSource(connectionString);` ile bağlantı havuzu, tip eşleme ve telemetri merkezi yönetilmeli.
- **`snake_case` Eşleme:** Başlangıçta `Dapper.DefaultTypeMap.MatchNamesWithUnderscores = true;` etkinleştirilmeli.
- **Tam Asenkron & İptal Destekli:** Tüm repository metotları `QueryAsync` / `ExecuteAsync` ve `CommandDefinition(..., cancellationToken: ct)` ile yazılmalı.
- **SQL Injection Koruması:** Dinamik string birleştirme yasak; tüm parametreler anonim obje veya `DynamicParameters` ile geçilmeli.

### 4.5. Aşamalı Geçiş Planı (Strangler Fig Stratejisi)
1. **Faz 1 (Hemen — DB Gerektirmez):** `progress-manager.js` içindeki `sessionStorage` → `localStorage` geçişi + `ITaskRepository` arayüzü ve JSON seed dosyası.
2. **Faz 2 (Altyapı):** `docker-compose.yml` (PostgreSQL 16/17), `Npgsql` + `Dapper` + `DbUp` entegrasyonu, `chapters` & `tasks` tablolarının oluşturulması ve `DapperTaskRepository` implementasyonu.
3. **Faz 3 (İlerleme Senkronizasyonu):** `learner_profiles` & `task_progress` tabloları + `/api/v1/progress/*` uç noktaları + PWA offline-first sync kuyruğu.
4. **Faz 4 (Atölye & Öğretmen Paneli):** `workshop_projects` (`JSONB`) kaydı ve sınıf kodu bazlı salt-okunur öğretmen özet ekranı.

---

## ⚡ 5. Önbellekleme (Caching) Stratejisi

Müfredat verisi (`chapters`, `tasks`) **%99.9 okuma ağırlıklıdır** ve yalnızca yeni içerik yayınlandığında değişir.

| Katman | Önerilen Mekanizma | Kapsam | TTL / Geçersiz Kılma |
|---|---|---|---|
| **L1/L2 Uygulama Önbelleği** | .NET 9/10 **`HybridCache`** (L1: `IMemoryCache`, opsiyonel L2: Redis) | `chapters`, `tasks` listesi ve `task:{id}` kayıtları | 30-60 dk TTL + admin güncellemesinde tag bazlı invalidation; **cache stampede** koruması yerleşik. |
| **HTTP Output Caching** | `app.UseOutputCache()` | `/`, `/Bolum`, `/Gorev/{id}` HTML çıktıları | İlerleme durumu istemcide işlendiği için HTML sayfaları tüm kullanıcılar için aynıdır; 5-15 dk sunucu önbelleği CPU yükünü dramatik biçimde azaltır. |
| **Statik Varlıklar & CDN** | `app.MapStaticAssets()` (`Program.cs:39`) | JS, CSS, SVG, `pixi.min.js` | `UseStaticFiles()` çakışması kaldırıldığında fingerprint'li `Cache-Control: public, max-age=31536000, immutable` + Brotli/Gzip otomatik devreye girer. |
| **İstemci / PWA Cache** | Service Worker + Cache API + `localStorage` | Çevrimdışı oyun varlıkları ve ilerleme | `proje_tasarim_dokumani.md:81` hedefiyle uyumlu offline-first çalışma. |

---

## 📈 6. Ölçeklenebilirlik, Güvenlik ve Operasyonel Dayanıklılık

1. **Yatay Ölçekleme (Horizontal Scaling):**
   - Uygulama stateless kalmalıdır. İleride kullanıcı/öğretmen oturumu eklendiğinde in-process `ASP.NET Session` yerine **JWT / DataProtection + Distributed Cache (Redis) / PostgreSQL** kullanılmalıdır.
2. **PostgreSQL Bağlantı Havuzu (Connection Pooling):**
   - Npgsql varsayılan havuz boyutu `100` bağlantıdır. Çoklu container (ör. 5+ replica) ortamında PostgreSQL `max_connections` sınırına takılmamak için araya **PgBouncer** (transaction pooling modu) konulması planlanmalıdır.
3. **Hız Sınırlama (Rate Limiting):**
   - `/api/v1/learners/anonymous`, `/api/v1/progress/*` ve `/api/v1/workshop/projects` gibi yazma (POST) uç noktaları açıldığında .NET 10'un yerleşik `builder.Services.AddRateLimiter(...)` middleware'i (IP/Token bazlı Sliding Window) ile spam ve DoS saldırılarına karşı korunmalıdır.
4. **Gözlemlenebilirlik (Observability):**
   - `Program.cs` içine `/health/live` (liveness) ve `/health/ready` (PostgreSQL bağlantısını doğrulayan readiness) uç noktaları eklenmeli.
   - Yapısal loglama (`OpenTelemetry` veya `Serilog`) ile yavaş SQL sorguları ve API hata oranları izlenmelidir.
5. **Çocuk Gizliliği ve KVKK Uyumu (7-14 Yaş):**
   - Ad-soyad, e-posta, IP adresi gibi doğrudan kişisel veriler (PII) veritabanında saklanmamalı; yalnızca rastgele `UUID` ve isteğe bağlı takma ad kullanılmalıdır.
   - `appsettings.json:8` içindeki `AllowedHosts: "*"` üretim ortamında gerçek alan adıyla sınırlandırılmalıdır.

---

## 🎯 7. Önceliklendirilmiş Aksiyon Planı

| Öncelik | Aksiyon | İlgili Dosya / Bileşen | Beklenen Kazanım |
|---|---|---|---|
| **P0** | `ProgressManager` depolamasını `sessionStorage` → `localStorage` yap ve versiyonlu şema (`schemaVersion: 1`) ekle | `wwwroot/js/progress-manager.js:14,45,136,148` | Sekme kapanınca öğrenci ilerlemesinin silinmesini anında önler. |
| **P0** | `isTaskUnlocked` için yapılandırılabilir geliştirme/üretim bayrağı ekle ve sabit bölüm sınırlarını (`1..10`, `11..22`) sunucu verisinden besle | `wwwroot/js/progress-manager.js:68-112` | Yeni bölüm eklendiğinde istemci-sunucu tutarsızlığını ortadan kaldırır. |
| **P1** | `project-a.csproj` içinde `Dapper` + güncel `Npgsql` (10.x) + `DbUp` ekle; `docker-compose.yml` ile yerel PostgreSQL ortamı kur | `project-a.csproj:11-16`, `appsettings*.json` | Veritabanı geçişini tekrarlanabilir ve geliştirici dostu hale getirir. |
| **P1** | `HybridCache` + `OutputCache` ekle ve `Program.cs:34` `UseStaticFiles()` çakışmasını gider | `Program.cs:34,39` | DB yükünü minimize eder, statik varlıklarda Brotli + immutable cache sağlar. |
| **P2** | Anonim `learner_profiles` + `task_progress` + `workshop_projects` tabloları ve `/api/v1/progress/sync` uç noktasını geliştir | Yeni `Api/` ve `Data/` katmanı | Cihazlar arası senkronizasyon, PWA offline sync ve öğretmen raporlamasının temelini atar. |
| **P2** | `/health/live`, `/health/ready`, `AddRateLimiter()` ve `AllowedHosts` sıkılaştırmasını uygula | `Program.cs`, `appsettings.json:8` | Üretim ortamında yüksek erişilebilirlik ve güvenlik sağlar. |
