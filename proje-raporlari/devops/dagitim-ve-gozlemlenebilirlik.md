# 🚀 Dağıtım (Deployment), Ortam Güvenliği ve Gözlemlenebilirlik Raporu

**Proje:** Püskül / Ritmik Kodlar (`project-a`) — ASP.NET Core .NET 10 MVC  
**Denetim Kapsamı:** Barındırma ve dağıtım hazırlığı (Docker, reverse proxy, HTTPS/HSTS), ortam ve gizli veri yapılandırması, yapılandırılmış günlükleme (structured logging), sağlık kontrolleri (health checks), izleme/telemetri ve gelecekteki PostgreSQL veritabanı için yedekleme/felaket kurtarma (Backup & DR) stratejisi.  
**İncelenen Temel Dosyalar:** `Program.cs`, `appsettings.json`, `appsettings.Development.json`, `Properties/launchSettings.json`, `project-a.csproj`, `Controllers/*.cs`, `Views/Shared/Error.cshtml`, `PROJE_ANALIZ_VE_GUVENLIK_RAPORU.md`.

---

## 1. Yönetici Özeti

Uygulama şu an tamamen **durumsuz (stateless)** bir ASP.NET Core .NET 10 MVC web uygulaması olarak çalışmaktadır; öğrenci ilerlemesi istemci tarafında (`sessionStorage`) tutulmakta, görev tanımları bellek içi `TaskRepository` üzerinden servis edilmektedir. `Program.cs` üzerinde temel HTTP güvenlik başlıkları ve üretimde HSTS/ExceptionHandler yapılandırması mevcuttur.

Buna karşın uygulama **üretim ortamına (production) dağıtım** için kritik altyapı bileşenlerinden yoksundur: konteynerizasyon (`Dockerfile`/`.dockerignore`), reverse proxy uyumluluğu (`UseForwardedHeaders`), sağlık uç noktaları (`/health/live`, `/health/ready`), yapılandırılmış loglama/telemetri, Türkçe üretim hata sayfası ve gelecekteki PostgreSQL geçişi için gizli veri + yedekleme/DR mimarisi henüz oluşturulmamıştır.

### Üretim Hazırlık Skoru Özeti
| Alan | Mevcut Durum | Risk Düzeyi |
| :--- | :--- | :---: |
| **Konteynerizasyon (Docker)** | `Dockerfile`, `.dockerignore`, `docker-compose.yml` yok | 🔴 Yüksek |
| **Reverse Proxy & HTTPS/HSTS** | `UseHttpsRedirection`/`UseHsts` var, `UseForwardedHeaders` ve `CSP` yok | 🔴 Yüksek |
| **Ortam & Gizli Veri Yönetimi** | `AllowedHosts: "*"`, `appsettings.Production.json` ve `UserSecretsId` yok | 🟠 Orta-Yüksek |
| **Yapılandırılmış Günlükleme** | Varsayılan düz metin konsol; `HomeController._logger` kullanılmıyor, diğerlerinde hiç yok | 🔴 Yüksek |
| **Sağlık Kontrolleri (Health Checks)** | `AddHealthChecks` / `MapHealthChecks` yok | 🔴 Yüksek |
| **İzleme & Telemetri** | OpenTelemetry / Prometheus / Sentry / istemci hata telemetrisi yok | 🟠 Orta |
| **PostgreSQL Backup & DR Hazırlığı** | Paketler yorumda (`Npgsql 9.0.3`, `Dapper 2.1.66`), strateji ve şema göç aracı yok | 🟠 Orta (Gelecek Faz) |

---

## 2. Barındırma ve Dağıtım Hazırlığı

### 2.1. Konteynerizasyon (Docker) Eksikliği
Depoda `Dockerfile`, `.dockerignore` veya `docker-compose.yml` bulunmamaktadır. .NET 10 için non-root (`app` kullanıcısı, port `8080`) ve çok aşamalı (multi-stage) önerilen `Dockerfile` mimarisi:

```dockerfile
# Build stage
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["project-a.csproj", "nuget.config", "./"]
RUN dotnet restore "project-a.csproj"
COPY . .
RUN dotnet publish "project-a.csproj" -c Release --no-restore -o /app/publish /p:UseAppHost=false

# Runtime stage (minimal, non-root)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080 \
    ASPNETCORE_ENVIRONMENT=Production
COPY --from=build /app/publish .
USER $APP_UID
ENTRYPOINT ["dotnet", "project-a.dll"]
```

**Zorunlu `.dockerignore` Kuralları:** `bin/`, `obj/`, `.git/`, `.nuget/`, `.vs/`, `.vscode/`, `proje-raporlari/`, `arayuz-prototipleri/`, `notes.txt` mutlaka dışlanmalıdır (aksi halde `.nuget/` ve `bin/` imaj boyutunu ve build süresini katlar).

### 2.2. Reverse Proxy ve Forwarded Headers Eksikliği
- `Program.cs` (satır 15–22) içinde `app.UseHsts()` ve `app.UseHttpsRedirection()` etkinleştirilmiştir; ancak `app.UseForwardedHeaders(...)` **eksiktir**.
- **Risk:** Uygulama Nginx, Caddy, Traefik, Cloudflare veya Kubernetes Ingress (TLS sonlandırma yapan bir reverse proxy) arkasına alındığında Kestrel istekleri `http` olarak görür. Bu durum:
  - `UseHttpsRedirection()` ile **sonsuz 307/308 yönlendirme döngüsüne**,
  - Loglarda gerçek kullanıcı IP'si yerine yalnızca proxy IP'sinin (`127.0.0.1` / container bridge IP) görünmesine,
  - Üretilen yönlendirme URL'lerinde şema/host uyuşmazlığına yol açar.
- **Çözüm:** `UseForwardedHeaders` boru hattının en başına (`UseHttpsRedirection` öncesine) yalnızca güvenilen proxy IP/CIDR listesi (`KnownProxies` / `KnownNetworks`) ile eklenmelidir.

### 2.3. HTTPS, HSTS ve HTTP Sertleştirme Bulguları
- **Güçlü Yönler (`Program.cs`, satır 15–32):**
  - Production ortamında `UseExceptionHandler("/Home/Error")` ve `UseHsts()` devrededir.
  - Güvenlik başlıkları middleware'i `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin` ve `Permissions-Policy: camera=(), microphone=(), geolocation=()` başlıklarını eklemektedir.
- **Eksikler ve Riskler:**
  1. **`Content-Security-Policy` (CSP) Eksik:** 7–14 yaş çocuklara yönelik bir platformda XSS ve istenmeyen harici kaynak yüklemelerine karşı CSP (en azından `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'self'`) tanımlanmalıdır. (Not: Mevcut View'lardaki inline `<script>` blokları dış dosyalara alınmalı veya `nonce` kullanılmalıdır.)
  2. **Kestrel `Server` Başlığı Sızıntısı:** `builder.WebHost.ConfigureKestrel(o => o.AddServerHeader = false);` ayarlanmadığı için yanıt başlıklarında `Server: Kestrel` bilgisi açığa çıkar.
  3. **HSTS Süresi:** Varsayılan 30 gün yerine üretimde `AddHsts(o => { o.MaxAge = TimeSpan.FromDays(365); o.IncludeSubDomains = true; })` yapılandırılmalıdır.
  4. **Dinamik Yanıt Sıkıştırma ve Rate Limiting Eksikliği:** `AddResponseCompression` (HTML/JSON için Brotli/Gzip) ve `AddRateLimiter` (okul dışı genel internette DoS/bot koruması) yapılandırılmamıştır.
  5. **Üretim Hata Sayfası İngilizce Şablon (`Views/Shared/Error.cshtml`, satır 1–25):**
     - Hata sayfasında hâlâ varsayılan İngilizce ASP.NET Core şablon metinleri (*"Error. An error occurred while processing your request."*, *"Development Mode"*, *"ASPNETCORE_ENVIRONMENT"*) yer almaktadır.
     - Bu durum hem teknik iç detayları son kullanıcıya ifşa etmekte hem de proje dil standardına (`GEMINI.md` Kural 4: Arayüz tarafı tamamen Türkçe) aykırı düşmektedir.

---

## 3. Ortam ve Yapılandırma Yönetimi

### 3.1. Mevcut Dosyaların İncelenmesi
- **`appsettings.json` (satır 1–9):**
  - `"AllowedHosts": "*"` (satır 8): Üretimde tüm `Host` başlıklarını kabul eder; **Host Header Injection** ve önbellek zehirlenmesi riskine açıktır. Üretim ortamında gerçek alan adlarıyla (ör. `puskul.example.com;www.puskul.example.com`) sınırlandırılmalıdır.
- **`appsettings.Development.json` (satır 1–8):** `appsettings.json` ile birebir aynı `LogLevel` ayarlarını içerir; ayrı bir `appsettings.Production.json` veya `appsettings.Staging.json` bulunmamaktadır.
- **`Properties/launchSettings.json` (satır 1–23):** Yalnızca yerel geliştirme profilleri (`http://localhost:5041`, `https://localhost:7019`) içerir; `ASPNETCORE_ENVIRONMENT=Development` doğrudur.
- **Yetkilendirme Ara Katmanı (`Program.cs`, satır 37):** `app.UseAuthorization()` çağrılmaktadır fakat kayıtlı kimlik doğrulama/yetkilendirme servisi yoktur (şu an boşa çalışıyor). Öğretmen Paneli geldiğinde Cookie/OIDC kimlik doğrulama ve rol tabanlı politikalar (`AddAuthorization`) eklenmelidir.

### 3.2. Gizli Veri (Secrets) Yönetimi Hazırlığı
- `project-a.csproj` içinde `<UserSecretsId>` tanımlı değildir.
- Gelecekte PostgreSQL bağlantı dizesi (`ConnectionStrings__DefaultConnection`), OAuth istemci sırları veya telemetri anahtarları eklendiğinde:
  - **Yerel Geliştirme:** `dotnet user-secrets init` + `.env.example` şablonu (gerçek sırlar asla Git'e eklenmez; `.gitignore` satır 17'de `*.env` hariç tutulmuştur).
  - **CI/CD & Üretim:** Ortam değişkenleri (12-Factor App) + Docker Secrets / Kubernetes Secrets / bulut kasası (Azure Key Vault, AWS Secrets Manager veya HashiCorp Vault).

---

## 4. Yapılandırılmış Günlükleme (Structured Logging)

### 4.1. Mevcut Durum ve Bulgular
- `Controllers/HomeController.cs` (satır 9–14): `ILogger<HomeController> _logger` enjekte edilmiş ancak hiçbir aksiyonda kullanılmamaktadır.
- `Controllers/ChapterController.cs`, `TaskController.cs`, `WorkshopController.cs` ve `Models/TaskModel.cs` (`TaskRepository`) dosyalarında **hiç loglama yoktur**.
- `Program.cs`: Yalnızca varsayılan düz metin (unstructured) konsol loglayıcısı aktiftir.

### 4.2. Riskler
- Üretimde bir kullanıcı `/Gorev/999` gibi geçersiz isteklere takıldığında, 500 hatası aldığında veya trafik artışı yaşandığında kök neden analizi (RCA) yapılamaz.
- Düz metin loglar Grafana Loki, ELK, Seq veya CloudWatch gibi merkezi sistemlerde alan bazlı (status code, route, duration, traceId) filtrelenemez.

### 4.3. Önerilen Mimari
1. **Yapılandırılmış JSON Loglama:** En azından yerleşik `builder.Logging.AddJsonConsole(...)` veya tercihen **Serilog** (`Serilog.AspNetCore` + `Serilog.Formatting.Compact`) ile tüm logların JSON olarak `stdout`'a yazılması.
2. **HTTP İstek Loglama ve Korelasyon:** `UseSerilogRequestLogging()` (veya W3C `TraceId` / `X-Correlation-ID` middleware) ile her isteğin `Method`, `Path`, `StatusCode`, `ElapsedMs` ve `TraceId` alanlarıyla tek satırda loglanması.
3. **Çocuk Verisi Gizliliği (KVKK / COPPA Uyumu):** 7–14 yaş kullanıcı kitlesi nedeniyle IP adresleri, kullanıcı adları veya ileride eklenecek öğrenci kimlik bilgileri loglara açık metin (PII) olarak yazılmamalı; maskeleme/destructuring politikası uygulanmalıdır.

---

## 5. Sağlık Kontrolleri (Health Checks) ve Yaşam Döngüsü

### 5.1. Mevcut Durum
- `Program.cs` içinde `AddHealthChecks()` veya `MapHealthChecks()` bulunmamaktadır.
- Docker `HEALTHCHECK`, Kubernetes `livenessProbe`/`readinessProbe` veya yük dengeleyici (Nginx/Cloudflare) sağlık denetimi yapılamaz.

### 5.2. Önerilen Sağlık Uç Noktası Tasarımı
- **`GET /health/live` (Liveness):** Uygulama sürecinin kilitlenmediğini doğrular (`Predicate = _ => false`, sıfır dış bağımlılık). Konteynerin ne zaman yeniden başlatılacağını belirler.
- **`GET /health/ready` (Readiness):** Uygulamanın trafik almaya hazır olduğunu doğrular (`Predicate = r => r.Tags.Contains("ready")`). Bugün `TaskRepository` bütünlük kontrolü (22 görevin yüklü olması), gelecekte PostgreSQL bağlantısı (`AspNetCore.HealthChecks.NpgSql`) eklenir.
- **Erişim Kısıtı:** Sağlık uç noktaları dış internete detaylı JSON hata çıktısı vermemeli; yalnızca iç ağdan erişilebilir olmalı veya sadece `Healthy`/`Unhealthy` durum kodu (`200`/`503`) dönmelidir.
- **Graceful Shutdown:** `HostOptions.ShutdownTimeout` (ör. 15–30 sn) tanımlanarak dağıtım sırasında gelen `SIGTERM` sinyallerinde açık isteklerin kesilmeden tamamlanması sağlanmalıdır.

---

## 6. İzleme, Metrikler ve Telemetri (Monitoring & Telemetry)

### 6.1. Mevcut Eksikler
- Sunucu tarafında metrik (RPS, hata oranı, p95 gecikme, GC/bellek kullanımı) veya dağıtık izleme (distributed tracing) toplanmamaktadır.
- İstemci tarafında (`wwwroot/js/`) `window.onerror` / `unhandledrejection` veya WebGL (`PixiEngine.isSupported()`) / `AudioContext` hata raporlaması yoktur. Eski okul bilgisayarlarında veya tabletlerde yaşanan Canvas/Ses arızaları geliştirici ekibi için tamamen görünmezdir.

### 6.2. Önerilen Gözlemlenebilirlik Yığını
1. **Sunucu Tarafı (OpenTelemetry):**
   - `OpenTelemetry.Extensions.Hosting`, `OpenTelemetry.Instrumentation.AspNetCore`, `OpenTelemetry.Instrumentation.Runtime` (ve PostgreSQL geldiğinde `Npgsql` instrumentation).
   - OTLP dışa aktarımı ile **Grafana + Prometheus + Tempo/Loki** (açık kaynak, self-hosted) veya bulut APM (Azure Monitor / Datadog).
2. **Temel Alarm (Alerting) Eşikleri:**
   - **5xx Hata Oranı:** 5 dakikalık pencerede > %1.
   - **p95 Yanıt Süresi:** > 500 ms (statik/MVC sayfaları için).
   - **Uptime / Readiness:** `/health/ready` ardışık 3 denemede `!= 200`.
   - **Kaynak Kullanımı:** Bellek > %80 veya CPU > %85 (5 dk sürekli).
3. **İstemci Tarafı Hafif Hata Raporlama:**
   - İleride PII içermeyen (anonim) bir `/api/telemetry/client-error` (rate-limited) uç noktası veya self-hosted Sentry ile JS/WebGL/Web Audio çalışma zamanı hatalarının izlenmesi.

---

## 7. Yedekleme ve Felaket Kurtarma (Backup & DR) Stratejisi — Gelecek PostgreSQL İçin

Mevcut MVP sürümünde kalıcı veritabanı yoktur; bu nedenle şimdilik kaynak kodun ve statik içeriklerin Git deposunda yedeklenmesi yeterlidir. Ancak `project-a.csproj` (satır 11–16: `Dapper 2.1.66`, `Npgsql 9.0.3`) ve `PROJE_ANALIZ_VE_GUVENLIK_RAPORU.md` (Bölüm 5.1: Öğretmen Paneli ve merkezi veritabanı) doğrultusunda PostgreSQL devreye alındığında aşağıdaki Backup & DR stratejisi zorunlu hale gelecektir:

### 7.1. Hedef Kurtarma Metrikleri (Eğitim Platformu İçin Önerilen)
- **RPO (Recovery Point Objective — Maksimum Veri Kaybı):** ≤ 15 dakika (WAL arşivleme / PITR ile) veya başlangıç aşamasında ≤ 24 saat (günlük tam yedek).
- **RTO (Recovery Time Objective — Maksimum Kesinti Süresi):** ≤ 1 saat (otomatik konteyner dağıtımı + yedekten geri yükleme betiği ile).

### 7.2. 3-2-1 Yedekleme ve PITR Mimarisi
1. **Mantıksal Yedek (Günlük):** Otomatik cron/job ile şifreli (GPG/AGE veya SSE-KMS) `pg_dump --format=custom` çıktısı; yerel disk + ayrı bölge nesne depolama (S3 / MinIO / Backblaze B2).
2. **Fiziksel Yedek ve PITR (Üretim Olgunluğu):** `pgBackRest` veya `WAL-G` ile sürekli WAL (Write-Ahead Log) arşivleme; yanlışlıkla tablo/veri silinmesi durumunda tam saniyeye geri dönüş (Point-in-Time Recovery).
3. **Saklama Politikası (Retention):** 7 günlük (günlük), 4 haftalık (haftalık), 6 aylık (aylık) dönen yedekler; nesne depolamada **immutability (Object Lock)** ile fidye yazılımı (ransomware) koruması.
4. **Geri Yükleme Tatbikatı (Restore Drill):** Test edilmemiş yedek, yedek değildir. Ayda bir kez otomatik CI/staging ortamında son yedeğin temiz bir PostgreSQL örneğine geri yüklenip bütünlüğünün (`SELECT count(*)`, şema doğrulama) test edilmesi.
5. **Veritabanı Şema Göçü (Migrations):** Dapper kullanılacağı için EF Core Migrations yerine **DbUp** veya **FluentMigrator** ile versiyonlu, geri alınabilir (rollback planlı) SQL göç betikleri CI/CD hattına bağlanmalıdır.
6. **KVKK ve Şifreleme:** 7–14 yaş öğrenci verileri hassastır; yedekler aktarım sırasında TLS ile, depolamada AES-256 ile şifrelenmeli, geliştirme/staging ortamlarına gerçek öğrenci verisi asla anonimleştirilmeden kopyalanmamalıdır.

---

## 8. Önceliklendirilmiş Aksiyon Planı

| Öncelik | Aksiyon | İlgili Dosya / Hedef | Etki |
| :---: | :--- | :--- | :--- |
| **P0 (Kritik)** | `Program.cs` içine `UseForwardedHeaders` ekle, `AddHealthChecks` + `/health/live` & `/health/ready` uç noktalarını tanımla | `Program.cs` | Reverse proxy arkasında sorunsuz HTTPS ve orkestrasyon sağlığı |
| **P0 (Kritik)** | `Dockerfile`, `.dockerignore` ve yerel test için `docker-compose.yml` oluştur (non-root, port `8080`) | `Dockerfile`, `.dockerignore` | Tutarlı, taşınabilir üretim dağıtımı |
| **P0 (Kritik)** | `Views/Shared/Error.cshtml` dosyasını teknik detay sızdırmayan, çocuk/öğretmen dostu Türkçe hata sayfasına dönüştür | `Views/Shared/Error.cshtml` | Güvenlik ve `GEMINI.md` dil standardı uyumu |
| **P1 (Yüksek)** | `appsettings.Production.json` oluştur; `AllowedHosts` değerini alan adına kısıtla; Kestrel `AddServerHeader = false`, HSTS (1 yıl) ve `CSP` başlığı ekle | `appsettings.Production.json`, `Program.cs` | Host Header Injection, XSS ve bilgi sızması koruması |
| **P1 (Yüksek)** | Yapılandırılmış JSON loglama (`AddJsonConsole` veya Serilog) ve HTTP istek/hata loglamasını etkinleştir; kullanılmayan `HomeController._logger` alanını değerlendir | `Program.cs`, `Controllers/*.cs` | Üretimde izlenebilirlik ve hızlı hata ayıklama |
| **P2 (Orta)** | OpenTelemetry (metrik + tracing) entegrasyonu, `AddResponseCompression`, `AddRateLimiter` ve `ShutdownTimeout` yapılandırması | `Program.cs`, `project-a.csproj` | Performans, DoS direnci ve kesintisiz dağıtım |
| **P2 (Orta)** | `dotnet user-secrets init` (`UserSecretsId`) ve `.env.example` hazırlığı; PostgreSQL geçişi öncesi DbUp/FluentMigrator + 3-2-1 şifreli yedekleme + aylık restore drill betiklerini hazırla | `project-a.csproj`, `ops/` | PostgreSQL fazına güvenli ve kesintisiz geçiş |
