# 🖌️ Püskül (Ritmik Kodlar)

**Püskül (Ritmik Kodlar)**, 7–14 yaş grubu çocuklara sözdizimi (syntax) bariyeri olmadan **şekil, renk, ritim ve pentatonik müzik** aracılığıyla bilişimsel düşünme kazandıran bir **ASP.NET Core (.NET 10) MVC** eğitim platformudur.

## ✨ Özellikler

- **1. Bölüm — Ritim Çayırı (Görev 1–10):** Olay tetikleme (`OnClick`), parça-bütün, koordinatlar, derinlik (`Z-Index`), hata ayıklama, döngü, koşul (`If-Else`), ölçekleme, pentatonik dizi ve simetrik senkronizasyon.
- **2. Bölüm — İkili Kod Devresi (Görev 11–22):** Bit (0/1), basamak değerleri (`16, 8, 4, 2, 1`), ikili-ondalık dönüşüm, bit kaydırma (`<<` / `>>`), koşullu kilit ve 5-bit final sınavı.
- **🧪 Serbest Atölye (`/Atolye`):** Scratch tarzı blok kodlama, döngü düzenleyici, pentatonik müzik ve geometrik desen tuvali.
- **🔒 Tasarımla Gizlilik (KVKK / Çocuk Güvenliği):** Kayıt/PII yok, harici CDN izleme yok, ilerleme ve ses tercihi yalnızca cihaz içi `localStorage`'da tutulur.

## 🚀 Kurulum ve Çalıştırma

### Gereksinimler
- [.NET 10 SDK](https://dotnet.microsoft.com/) (`10.0.401` veya üzeri — `global.json` ile sabitlenmiştir)

### Yerel Geliştirme
```bash
dotnet restore
dotnet build -c Release
dotnet run
```

Uygulama varsayılan olarak `http://localhost:5041` veya `https://localhost:7019` adresinde açılır.

### Otomatik Testler
```bash
dotnet build -c Release
dotnet run -c Release --no-build --no-launch-profile -- --test
```

### Sağlık Kontrolü (Health Checks)
- `GET /health/live` — Süreç canlılık kontrolü
- `GET /health/ready` — Müfredat veri hazırlık kontrolü

### Docker ile Çalıştırma
```bash
docker build -t puskul:latest .
docker run -p 8080:8080 puskul:latest
```

## 📁 Proje Yapısı

- `Controllers/` — MVC denetleyicileri (`Home`, `Chapter`, `Task`, `Workshop`)
- `Models/` — Görev (`TaskModel`) ve bölüm (`ChapterModel`) veri modelleri
- `Repositories/` — `ITaskRepository` soyutlaması ve `InMemoryTaskRepository`
- `Middleware/` — `SecurityHeadersMiddleware` (CSP, HSTS, COOP/CORP, Permissions-Policy)
- `HealthChecks/` — `CurriculumHealthCheck`
- `Views/` — Türkçe Razor görünümleri ve çocuk dostu hata/gizlilik sayfaları
- `wwwroot/js/` — Canvas2D motoru, Web Audio pentatonik ses motoru, modüler 22 görev ve Serbest Atölye
- `proje-raporlari/` — Kapsamlı teknik ve pedagojik denetim raporları
