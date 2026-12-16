# 🐍 Püskül Python Akademi

**Püskül Python Akademi**, 5–8. sınıf ve BİLSEM öğrencilerine gerçek Python 3 (`if / elif / else`, `for`, karşılaştırmalar) mantığını klavyesiz, koordinatsız **Yol Ayrımı (PathFork)** sahnesi üzerinde öğreten **ASP.NET Core (.NET 10) N-Tier MVC** eğitim platformudur.

## ✨ Özellikler

- **10 Görevlik Sarmal Python Müfredatı (`/Akademi`):** `fill` (boşluk tamamla), `predict` (tahmin et), `parsons` (sırala ve girintile) ve `debug` (hata avı) modları; kademeli `💬 Anlam` sözlüğü (Görev 9–10 sınav modunda kilitli kapalı).
- **LÖVE2D (Lua) WebAssembly + SVG Sahne:** `game/love/` altındaki LÖVE2D motoru `love.js` ile tarayıcıda çalışır; desteklenmeyen ortamlarda otomatik SVG sahneye düşer.
- **Öğrenci Katılımı (`/Katil`):** İsteğe bağlı ad, 5–8. sınıf veya özel sınıf düzeyi ve BİLSEM alanı seçimi.
- **Yönetici Paneli (`/Admin/Panel`):** 3 yönlü analitik (öğrenci, görev, grup bazlı) ve 5 sayfalı Excel (`.xlsx`) dışa aktarımı.

## 🏛️ Proje Mimarisi

```text
ProjectA.Web → ProjectA.Services → ProjectA.Data → ProjectA.Domain
```

- `src/ProjectA.Domain/` — Saf domain varlıkları
- `src/ProjectA.Data/` — SQLite bağlantısı, şema ve repository katmanı
- `src/ProjectA.Services/` — İş kuralları, doğrulama, analitik ve Excel dışa aktarımı
- `src/ProjectA.Web/` — ASP.NET Core MVC sunum katmanı, güvenlik başlıkları, PWA ve statik dosyalar
- `game/love/` — LÖVE2D (Lua) Yol Ayrımı sahne motoru ve `--selftest` paketi
- `docs/ORNEK_SORULAR.md` — 10 görevlik örnek soru kataloğu

## 🚀 Kurulum ve Doğrulama

```powershell
# Derleme ve .NET testleri
dotnet build project-a.sln -c Release --no-restore --nologo -m:1 /p:UseSharedCompilation=false
dotnet run --project src/ProjectA.Web/ProjectA.Web.csproj -c Release --no-build --no-launch-profile -- --test

# Python müfredat ve köprü testleri
npm run test:python

# LÖVE2D selftest ve WebAssembly paketi
& "C:\Program Files\LOVE\lovec.exe" game/love --selftest
npm run build:love
```

### Sağlık Kontrolü
- `GET /health/live` — Süreç canlılık kontrolü
- `GET /health/ready` — Müfredat veri hazırlık kontrolü
