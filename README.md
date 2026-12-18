# 🐍 Püskül Python Akademi

**Püskül Python Akademi**, 5–8. sınıf ve BİLSEM öğrencilerine gerçek Python 3 (`if / elif / else`, `for`, karşılaştırmalar) kod okuma ve çıktı tahmin mantığını klavyesiz, koordinatsız **Yol Ayrımı ve A–F Kapı Koridoru (PathFork)** sahnesi üzerinde öğreten **ASP.NET Core (.NET 10) N-Tier MVC** eğitim ve araştırma platformudur.

## ✨ Özellikler

- **10 Görev / 30 Aşamalı Predict Python Müfredatı (`/Akademi`):** Görev 1–4 `if / elif / else` & iç içe `if`, Görev 5–8 `for` döngüleri + A–F koridor kapıları, Görev 9–10 `💬 Anlam` sözlüğü kilitli kapalı Transfer Sınavı; `/Akademi/Gorev/{slug}` URL yapısı ve sunucu taraflı sıralı görev kilidi.
- **LÖVE2D (Lua) WebAssembly + SVG Sahne:** `game/love/` altındaki LÖVE2D motoru `love.js` ile tarayıcıda sandbox iframe içinde çalışır; desteklenmeyen ortamlarda otomatik SVG sahneye düşer.
- **Öğrenci Katılımı (`/Katil`):** İsteğe bağlı ad/rumuz, 5–8. sınıf veya özel sınıf düzeyi ve BİLSEM alanı seçimi.
- **Yalnızca Yönetici Paneli (`/Admin/Panel`):** Rol tabanlı `[Authorize(Roles = "Admin")]` erişim, 3 yönlü araştırma analitiği (öğrenci, görev, grup bazlı) ve 5 sayfalı Excel (`.xlsx`) dışa aktarımı.

## 🏛️ Proje Mimarisi

```text
ProjectA.Web → ProjectA.Services → ProjectA.Data → ProjectA.Domain
```

- `src/ProjectA.Domain/` — Saf domain varlıkları
- `src/ProjectA.Data/` — Çift veritabanı sağlayıcısı: canlı ortamda **Neon PostgreSQL (`DATABASE_URL`)** + `NpgsqlDataSource`, yerel geliştirmede **SQLite (WAL)**
- `src/ProjectA.Services/` — İş kuralları, doğrulama, araştırma analitiği ve OpenXML Excel dışa aktarımı
- `src/ProjectA.Web/` — ASP.NET Core MVC sunum katmanı, sıkı CSP güvenlik başlıkları, PostgreSQL DataProtection anahtar deposu, PWA ve statik dosyalar
- `tests/ProjectA.IntegrationTests/` — xUnit `WebApplicationFactory<Program>` HTTP ve gerçek PostgreSQL entegrasyon testleri
- `game/love/` — LÖVE2D (Lua) Yol Ayrımı & A–F kapı motoru ve `--selftest` paketi
- `docs/ORNEK_SORULAR.md` — 10 görevlik örnek soru kataloğu

## 🚀 Kurulum ve Doğrulama

```powershell
# Derleme, yerleşik .NET testleri ve xUnit entegrasyon testleri
dotnet build project-a.sln -c Release --no-restore --nologo -m:1 /p:UseSharedCompilation=false
dotnet run --project src/ProjectA.Web/ProjectA.Web.csproj -c Release --no-build --no-launch-profile -- --test
dotnet test tests/ProjectA.IntegrationTests/ProjectA.IntegrationTests.csproj -c Release --no-build

# Python müfredat ve köprü testleri
npm run test:python

# LÖVE2D selftest ve WebAssembly paketi
& "C:\Program Files\LOVE\lovec.exe" game/love --selftest
npm run build:love
```

### Sağlık ve SEO Uçları
- `GET /health/live` — Süreç canlılık kontrolü (`Dockerfile` `--healthcheck` ile kullanılır)
- `GET /health/ready` — Müfredat ve veritabanı (PostgreSQL / SQLite) hazırlık kontrolü
- `GET /sitemap.xml` — Dinamik XML site haritası
