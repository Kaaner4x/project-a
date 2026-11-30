# ⚙️ Build, Paket Yönetimi ve CI/CD Denetim Raporu

**Proje:** Püskül / Ritmik Kodlar (`project-a`) — ASP.NET Core .NET 10 MVC  
**Denetim Kapsamı:** `.NET 10` derleme/geri yükleme kurulumu, NuGet yapılandırması, CI/CD boru hatları (GitHub Actions), otomatik test kapısı (`dotnet run -- --test`), statik varlık (asset) hattı ve dallanma/sürümleme iş akışı.  
**İncelenen Temel Dosyalar:** `project-a.csproj`, `project-a.sln`, `Program.cs`, `nuget.config`, `.gitignore`, `Tests/UnitTests.cs`, `Views/Shared/_Layout.cshtml`, `Views/Task/Index.cshtml`, `Properties/launchSettings.json`, `wwwroot/`.

---

## 1. Yönetici Özeti

`project-a`, harici NuGet bağımlılığı olmayan yalın bir **.NET 10.0 ASP.NET Core MVC** uygulamasıdır. Yerel `Release` derlemesi sıfır hata ve sıfır uyarı ile tamamlanmakta, dahili 477 test senaryosunun tamamı geçmektedir (`TEST_EXIT=0`). Buna karşın proje, **otomatik kalite kapıları (CI/CD)**, **tekrarlanabilir derleme sabitleri (`global.json`, paket kilidi)**, **standart test projesi ayrımı** ve **statik varlık optimizasyonu (bundling/minification/temizlik)** açısından üretim öncesi kritik boşluklar barındırmaktadır.

### Öne Çıkan Sayısal Bulgular
| Metrik | Mevcut Durum | Değerlendirme |
| :--- | :--- | :--- |
| **Derleme (`dotnet build -c Release`)** | 0 Uyarı, 0 Hata (~6.66 sn) | ✅ Temiz derleme |
| **Otomatik Testler (`--test`)** | 477 / 477 PASS (`exit 0`, hata halinde `exit 1`) | ⚠️ Çalışıyor ancak üretim projesine gömülü |
| **CI/CD İş Akışları (`.github/workflows/`)** | 0 dosya (mevcut değil) | 🔴 Kritik eksiklik |
| **Git Dalları ve Etiketler (Tags)** | Yalnızca `main` (15 commit), 0 tag/release | 🟠 Sürüm yönetimi eksik |
| **Statik Varlık Boyutu (`wwwroot/`)** | ~12.4 MB (6.2 MB `.map`, 1.07 MB ölü `jquery*`, 2.0 MB 8 SVG) | 🔴 Ağır ve optimize edilmemiş |
| **Görev Sayfası JS İstek Sayısı** | 30 ayrı `<script>` etiketi (24'ü görev sayfasına özel) | 🔴 HTTP/performans darboğazı |

---

## 2. .NET 10 Build ve Restore Kurulumu

### 2.1. Mevcut Yapı ve Güçlü Yönler
- **`project-a.csproj` (satır 1–18):**
  - `Microsoft.NET.Sdk.Web` SDK'sı ile `<TargetFramework>net10.0</TargetFramework>`, `<Nullable>enable</Nullable>` ve `<ImplicitUsings>enable</ImplicitUsings>` etkin.
  - Sıfır harici NuGet paketi sayesinde restore süresi çok hızlıdır ve üçüncü parti güvenlik açığı yüzeyi şu an minimumdadır.
  - Satır 11–16 arasında gelecekteki PostgreSQL geçişi için `Dapper 2.1.66` ve `Npgsql 9.0.3` yorum satırı olarak planlanmıştır.
- **`project-a.sln` (satır 1–24):** `Debug|Any CPU` ve `Release|Any CPU` yapılandırmaları standart biçimde tanımlıdır.
- **Doğrulanan Derleme Çıktısı:** `dotnet build -c Release --no-restore` komutu `bin\Release\net10.0\project-a.dll` çıktısını **0 Uyarı, 0 Hata** ile üretmiştir.

### 2.2. Tespit Edilen Boşluklar ve Riskler
1. **`global.json` Eksikliği (Orta Risk):** Geliştirme ortamında 4 farklı .NET SDK (`8.0.428`, `9.0.318`, `10.0.303`, `10.0.401`) yüklüdür. `global.json` bulunmadığı için farklı geliştirici makineleri ve CI runner'ları farklı SDK yama sürümleriyle derleme yaparak tutarsız davranışlara ("benim makinemde çalışıyor") yol açabilir.
2. **Derleme Sertleştirme ve Analizör Eksikliği (Orta Risk):** `Directory.Build.props` veya `project-a.csproj` içinde `TreatWarningsAsErrors`, `AnalysisLevel`, `EnforceCodeStyleInBuild`, `Deterministic` ve `ContinuousIntegrationBuild` ayarları yoktur. Kod kalitesi ve uyarı regresyonları derleme aşamasında engellenmemektedir.
3. **Test Kodlarının Üretim Derlemesine Gömülmesi (Yüksek Risk):** `Tests/UnitTests.cs` (431 satır) doğrudan `project-a.csproj` içindedir ve `Program.cs` (satır 1–5) `--test` argümanı ile bu sınıfı çağırır. Sonuç olarak:
   - `dotnet publish -c Release` çıktısındaki `project-a.dll` dosyası tüm test kodlarını taşır.
   - `project-a.sln` içinde ayrı bir test projesi (`tests/project-a.Tests/project-a.Tests.csproj`) bulunmaz.
4. **Boş `README.md` ve Artık IDE Ayarı (Düşük Risk):**
   - `README.md` **0 bayttır**; yeni katılımcılar veya CI kurulumu için derleme/çalıştırma/test talimatları yoktur.
   - `.vscode/c_cpp_properties.json` dosyası C/C++ (MSYS2/GCC) yapılandırması içerir ve .NET projesiyle ilgisizdir (`.gitignore` tarafından hariç tutulsa da yerelde gürültü yaratır).

---

## 3. NuGet Yapılandırması ve Tedarik Zinciri Güvenliği

### 3.1. Mevcut Yapı (`nuget.config`)
```xml
<configuration>
  <packageSources>
    <clear />
    <add key="nuget.org" value="https://api.nuget.org/v3/index.json" />
  </packageSources>
  <config>
    <add key="globalPackagesFolder" value="./.nuget/packages" />
  </config>
</configuration>
```
- **Güçlü Yön:** `<clear />` kullanımı makine düzeyindeki istenmeyen yerel/özel NuGet kaynaklarını temizleyerek kaynak kirliliğini önler.

### 3.2. Boşluklar ve Riskler
1. **Repo İçi `globalPackagesFolder` (`./.nuget/packages`, satır 8) (Yüksek Risk):**
   - Paket önbelleği proje dizinine yönlendirilmiştir (`.gitignore` satır 4 ile Git'ten hariç tutulmuştur).
   - Ancak GitHub Actions `actions/setup-dotnet` (`cache: true`) varsayılan olarak kullanıcı ev dizinindeki `~/.nuget/packages` yolunu önbelleğe alır; `./.nuget/packages` nedeniyle CI önbelleklemesi boşa düşer veya özel yapılandırma gerektirir.
   - İleride Docker imajı oluşturulurken `.dockerignore` eksik kalırsa yüzlerce MB'lık `.nuget/` klasörü build context'ine taşınır.
2. **Paket Kilidi ve Kaynak Eşleme Eksikliği (Orta Risk):**
   - `RestorePackagesWithLockFile` (`packages.lock.json`) etkin değildir. `Dapper` ve `Npgsql` (ve ileride `Serilog`, `OpenTelemetry`) eklendiğinde geçişli (transitive) bağımlılıkların deterministik geri yüklenmesi garanti altına alınamaz.
   - `<packageSourceMapping>` tanımlanmamıştır (Dependency Confusion riskine karşı koruma).
3. **Otomatik Güvenlik Açığı Tarama Eksikliği (Orta Risk):** `dotnet list package --vulnerable --include-transitive` kontrolü veya `.github/dependabot.yml` tanımlı değildir.

---

## 4. Eksik CI/CD Boru Hatları (GitHub Actions)

Depo `https://github.com/Kaaner4x/project-a.git` adresinde barındırılmasına rağmen `.github/workflows/` dizini mevcut değildir. Tüm derleme ve test kontrolleri geliştiricinin manuel disiplinine bırakılmıştır.

### 4.1. Olması Gereken Minimum CI Boru Hattı (`.github/workflows/ci.yml`)
Aşağıdaki iş akışı her `push` ve `pull_request` olayında derleme, test, biçimlendirme ve güvenlik denetimini otomatikleştirir:

```yaml
name: CI - Build & Test

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

permissions:
  contents: read

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    env:
      DOTNET_NOLOGO: true
      DOTNET_CLI_TELEMETRY_OPTOUT: true
      NUGET_PACKAGES: ${{ github.workspace }}/.nuget/packages
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup .NET 10 SDK
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '10.0.x'
          cache: true
          cache-dependency-path: '**/packages.lock.json'

      - name: Restore dependencies
        run: dotnet restore project-a.sln

      - name: Build (Release)
        run: dotnet build project-a.sln -c Release --no-restore -p:ContinuousIntegrationBuild=true

      - name: Run Automated Unit Tests
        run: dotnet run --project project-a.csproj -c Release --no-build --no-launch-profile -- --test

      - name: Audit NuGet Packages
        run: dotnet list project-a.sln package --vulnerable --include-transitive

      - name: Publish Artifact Smoke Check
        run: dotnet publish project-a.csproj -c Release --no-build -o ./artifacts/publish

      - name: Upload Build Artifact
        if: github.ref == 'refs/heads/main'
        uses: actions/upload-artifact@v4
        with:
          name: project-a-release
          path: ./artifacts/publish
          retention-days: 14
```

> **Not:** `Tests/UnitTests.cs` ayrı bir xUnit projesine taşındığında `dotnet run ... -- --test` adımı `dotnet test --no-build --logger "trx;LogFileName=test-results.trx" --collect:"XPlat Code Coverage"` ile değiştirilmelidir.

---

## 5. Otomatik Test Kapısı Analizi (`dotnet run -- --test`)

### 5.1. Güçlü Yönler
- `Program.cs` (satır 1–5) ve `Tests/UnitTests.cs` (satır 10–430) üzerinden tek komutla **477 birim ve sözleşme testi** saniyeler içinde koşabilmektedir.
- `Tests/UnitTests.cs` (satır 425–428): `if (failed > 0) Environment.Exit(1);` mekanizması sayesinde başarısız testler sıfır dışı çıkış kodu (non-zero exit code) döndürerek CI kapısını doğru biçimde kırar.

### 5.2. Kritik Boşluklar ve Riskler
1. **Sessiz Atlama (False Positive) Riski (`Tests/UnitTests.cs`, satır 354, 374, 390, 396, 406, 415):**
   - Dosya tabanlı sözleşme testleri `if (File.Exists(siteCss)) { ... }` şeklinde sarılmıştır ve çalışma dizini olarak `Directory.GetCurrentDirectory()` kullanır (satır 365).
   - Test runner proje kökü dışında bir dizinden (ör. `bin/Release/net10.0`) çalıştırılırsa `File.Exists` false döner, onlarca kritik sözleşme testi **hiç koşmadan** toplam sonuç yeşil (`TEST_EXIT=0`) çıkar!
2. **Standart Test Ekosisteminden Kopukluk:**
   - `dotnet test` uyumlu değildir (xUnit/NUnit/MSTest yok). Bu nedenle TRX/JUnit XML test raporu, GitHub PR Checks açıklaması ve Coverlet kod kapsama (code coverage) ölçümü alınamaz.
3. **Launch Profile Yan Etkisi:**
   - `dotnet run -c Release --no-build -- --test` çalıştırıldığında `Properties/launchSettings.json` profili otomatik yüklenmektedir (çıktıda gözlemlendi). CI ortamında `--no-launch-profile` bayrağı verilmezse `ASPNETCORE_ENVIRONMENT=Development` gibi istenmeyen değişkenler enjekte edilir.
4. **JavaScript Çalışma Zamanı Testi Eksikliği:**
   - `wwwroot/js/` altında 31 özel JS dosyası (~300+ KB iş mantığı) bulunmasına rağmen tüm JS doğrulaması C# içinde `File.ReadAllText(...).Contains(...)` ile metin araması düzeyinde yapılmaktadır. Gerçek tarayıcı (Playwright) veya JS birim testi (Vitest/Node test runner) yoktur.

---

## 6. Statik Varlık (Asset) Pipeline, Paketleme ve Küçültme

### 6.1. Mevcut Envanter (`wwwroot/`)
| Dosya Türü / Klasör | Adet | Toplam Boyut | Durum ve Bulgu |
| :--- | :---: | :---: | :--- |
| `.map` (Source Maps) | 24 | **6.367,3 KB (~6.2 MB)** | 🔴 `bootstrap` ve `jquery` kaynak haritaları; üretim paketini gereksiz şişirir. |
| `wwwroot/lib/bootstrap` | 45 | **8.482,2 KB (~8.3 MB)** | 🔴 Yalnızca `bootstrap.min.css` ve `bootstrap.bundle.min.js` kullanılıyor; geri kalan 43 dosya (RTL, grid, esm, unminified, `.map`) ölü yük. |
| `wwwroot/lib/jquery*` | 15 | **1.072,8 KB (~1.05 MB)** | 🔴 `Views/` ve `wwwroot/js/` taramasında **sıfır kullanım** (`_ValidationScriptsPartial.cshtml` şablon artığı hariç). |
| `wwwroot/img/*.svg` | 8 | **2.054,8 KB (~2.0 MB)** | 🟠 Her biri ~280–289 KB (`firca.svg`, `firca-ziplama.svg`, `puskul-mascot.svg` birebir 289.3 KB); SVGO ile optimize edilmemiş. |
| `wwwroot/js/` (Özel JS) | 31 | ~305 KB | 🔴 Hiçbir bundling veya minification yok. |
| `wwwroot/css/` (Özel CSS) | 2 | 63,2 KB | 🟠 `site.css` (37.5 KB) ve `adventure-path.css` (25.7 KB) küçültülmemiş. |
| `wwwroot/lib/pixi` | 1 | 445,4 KB | ✅ Tek küçültülmüş dosya (`pixi.min.js`). |

### 6.2. Kritik Mimari ve Performans Bulguları
1. **`UseStaticFiles()` ve `MapStaticAssets()` Çakışması (`Program.cs`, satır 34, 39, 44):**
   - `Program.cs` hem `app.UseStaticFiles()` hem de .NET 9/10'un yeni `app.MapStaticAssets()` + `.WithStaticAssets()` mekanizmasını birlikte çağırmaktadır.
   - `UseStaticFiles()` boru hattında daha önce yer aldığı için statik dosya isteklerini yakalayıp sonlandırır; `MapStaticAssets()`'ın build/publish zamanında ürettiği **Brotli/Gzip ön-sıkıştırma** ve **içerik tabanlı ETag/fingerprint** kazanımları büyük ölçüde devre dışı kalır.
2. **Görev Sayfasında 30 Script Yüklemesi (`Views/Task/Index.cshtml`, satır 329–357 & `Views/Shared/_Layout.cshtml`, satır 77–82):**
   - Bir öğrenci yalnızca Görev 1'i açtığında dahi `task1.js` ile `task22.js` arasındaki **tüm 22 görev modülü** ayrı ayrı `<script>` etiketleriyle indirilmektedir.
   - Yalnızca aktif görevin (veya bölüm paketinin) yüklenmesi, ayrıca bir build-time bundler (**esbuild** veya **WebOptimizer / LibMan**) ile tekilleştirilmesi mobil ve okul ağlarında sayfa açılış süresini dramatik biçimde iyileştirir.
3. **Harici Google Fonts Bağımlılığı (`Views/Shared/_Layout.cshtml`, satır 9–11):**
   - `fonts.googleapis.com` ve `fonts.gstatic.com` bağlantıları internet erişimi kısıtlı/filtreli okul ağlarında (MEB ağı veya köy okulları) fontların yüklenmemesine ve sayfa render gecikmesine neden olur. WOFF2 dosyaları self-hosted olarak `wwwroot/fonts/` altına alınmalıdır.

---

## 7. Dallanma (Branching), Sürümleme ve Git Hijyeni

### 7.1. Mevcut Durum
- **Dallar:** Yalnızca `main` (`origin/main`), toplam 15 commit.
- **Etiketler / Sürümler:** Hiç Git tag (`v0.1.0` vb.) veya GitHub Release oluşturulmamış.
- **Commit Standardı:** Conventional Commits + emoji (`✨ feat:`, `🧪 test:`) tutarlı şekilde kullanılıyor (güçlü yön).
- **`.gitignore`:** Kapsamlı Visual Studio şablonu (433 satır); `.nuget/`, `bin/`, `obj/`, `*.env`, `*.pfx` kuralları doğru tanımlı. Ancak geçici/çalışma dosyası niteliğindeki `notes.txt` (8.9 KB) depoda takip edilmektedir.

### 7.2. Önerilen Dallanma ve Sürümleme Akışı
- **Trunk-Based / Kısa Ömürlü Feature Branch Modeli:** `main` dalı korumalı (Branch Protection: doğrudan push kapalı, en az 1 onay + yeşil CI zorunlu) tutulmalı; geliştirmeler `feat/<konu>`, `fix/<konu>` dallarından PR ile birleştirilmelidir.
- **Semantik Sürümleme (SemVer):** Her kararlı faz sonunda `v0.1.0`, `v0.2.0` etiketleri ile GitHub Release ve otomatik Release Notes üretilmelidir.

---

## 8. Önceliklendirilmiş Aksiyon Planı

| Öncelik | Aksiyon | İlgili Dosya / Hedef | Etki |
| :---: | :--- | :--- | :--- |
| **P0 (Kritik)** | GitHub Actions CI iş akışını (`build`, `test`, `audit`, `publish`) ekle ve `main` dalında zorunlu kıl | `.github/workflows/ci.yml` | Kırık kodun `main`'e girmesini engeller |
| **P0 (Kritik)** | `Tests/UnitTests.cs` dosyasını ayrı bir `xUnit` test projesine taşı; üretim `project-a.dll`'den `--test` kodunu çıkar; `File.Exists` sessiz atlamalarını `Assert.True(File.Exists(...))` yap | `tests/project-a.Tests/`, `Program.cs`, `project-a.sln` | Gerçek `dotnet test`, TRX/coverage, temiz üretim çıktısı |
| **P1 (Yüksek)** | `Program.cs` içinde `UseStaticFiles()` ile `MapStaticAssets()` çakışmasını gider (yalnızca `MapStaticAssets()` + `@Assets[...]` veya bilinçli tek strateji) | `Program.cs`, `Views/Shared/_Layout.cshtml` | Otomatik Brotli/Gzip ön-sıkıştırma ve caching |
| **P1 (Yüksek)** | `Views/Task/Index.cshtml` içinde tüm 22 görev JS'i yerine yalnızca aktif görev/bölüm modülünü yükle; `wwwroot/lib/jquery*` ve `.map` dosyalarını temizle (~7.3 MB tasarruf) | `Views/Task/Index.cshtml`, `wwwroot/lib/` | Sayfa yükleme hızında ve paket boyutunda büyük düşüş |
| **P1 (Yüksek)** | `global.json` oluştur (.NET `10.0.401` sabitle) ve `nuget.config` içindeki `./.nuget/packages` yerine CI dostu standart cache stratejisine geç; `packages.lock.json` etkinleştir | `global.json`, `nuget.config`, `project-a.csproj` | Tekrarlanabilir build ve hızlı CI önbelleği |
| **P2 (Orta)** | `wwwroot/img/*.svg` dosyalarını SVGO ile sıkıştır, tekrar eden 289 KB'lık maskot SVG'lerini tekilleştir; Google Fonts'u yerel WOFF2 olarak barındır | `wwwroot/img/`, `wwwroot/fonts/` | Okul/offline ağlarda kesintisiz ve hızlı açılış |
| **P2 (Orta)** | `Directory.Build.props` ile `TreatWarningsAsErrors` (Release), Roslyn analizörleri ve `dotnet format` kontrolünü ekle; `README.md` dosyasını doldur | `Directory.Build.props`, `README.md` | Kod kalitesi standardizasyonu ve hızlı onboarding |
| **P3 (Düşük)** | `esbuild` veya `WebOptimizer` ile JS/CSS minification/bundling hattı kur; Playwright ile temel smoke E2E testi ekle; SemVer etiketleme ve Dependabot yapılandır | `.github/dependabot.yml`, `package.json` / `.csproj` | Tam uçtan uca üretim otomasyonu |
