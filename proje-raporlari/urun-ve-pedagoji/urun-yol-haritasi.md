# 🗺️ Püskül (Ritmik Kodlar) — Ürün Hazırlık Değerlendirmesi ve 30/60/90 Gün Yol Haritası

**Ürün:** Püskül / Ritmik Kodlar (ASP.NET Core .NET 10 MVC)  
**Değerlendirme Odağı:** MVP → Üretim (Production) Geçişi, Özellik Önceliklendirme, Mimari Yol Haritası ve KPI Çerçevesi  
**Tarih:** 2026-11-28

---

## 1. Ürün Hazırlık Değerlendirmesi (MVP → Üretim)

Mevcut kod tabanı incelendiğinde **Püskül**, erken bir **Çalışan MVP / Etkileşimli Prototip** aşamasındadır. 22 görevlik 2 bölüm, modüler JS görev motoru (`wwwroot/js/tasks-chapter1/*`, `tasks-chapter2/*`), Web Audio API pentatonik sentezleyici (`wwwroot/js/audio-engine.js`) ve kıvrımlı Macera Haritası (`Views/Chapter/Index.cshtml`) canlı bir okul/ev demosu için etkileyici bir temel sunmaktadır.

Ancak ürünün gerçek sınıf ortamlarında ve bireysel öğrencilerde **üretim (Production)** düzeyinde kullanılabilmesi için aşağıdaki kritik boşlukların kapatılması gerekmektedir:

### Ürün Olgunluk Matrisi

| Ürün Alanı | Mevcut Aşama | Skor (10) | Tespit Edilen Kanıt ve Boşluklar |
|---|---|---|---|
| **Çekirdek Oyun & Müfredat** | Kısmi MVP | **6.5 / 10** | 60 planlanan görevin 22'si (`Models/TaskModel.cs`) mevcut; Bölüm 3–6 sadece prototip (`arayuz-prototipleri/*`). Görev 16 ve 22 birebir aynı (`target: 7`). |
| **Atölye (Sandbox) Deneyimi** | Bozuk MVP | **4.5 / 10** | `Views/Workshop/Index.cshtml` (`window.workshop`) ile `wwwroot/js/workshop.js` (`window.atolye`) isim çakışması blok kontrollerini bozuyor; menüde link yok. |
| **Navigasyon & Kullanıcı Akışı** | MVP | **6.0 / 10** | `Views/Task/Index.cshtml` (s. 11) Çıkış butonu `/Bolum` yerine `/` ana sayfasına dönüyor; haritada görev başlıkları yok (`Views/Chapter/Index.cshtml` s. 100). |
| **İlerleme & Veri Kalıcılığı** | Prototip | **3.0 / 10** | `wwwroot/js/progress-manager.js` yalnızca `sessionStorage` kullanıyor (sekme kapanınca ilerleme silinir); `isTaskUnlocked()` sabit `return true` (s. 68–70). PostgreSQL/Dapper (`project-a.csproj` s. 11–16) yorum satırında. |
| **Öğretmen / Veli Deneyimi** | Yok | **0.0 / 10** | Sınıf oluşturma, öğrenci ilerleme takibi, kazanım raporu veya ödev atama paneli yok. |
| **PWA & Çevrimdışı Çalışma** | Yok | **1.0 / 10** | `proje_tasarim_dokumani.md` (s. 76–84) Offline-First PWA hedefliyor ancak `manifest.json` ve `service-worker.js` yok; Google Fonts harici CDN'e bağımlı (`_Layout.cshtml` s. 9–11). |
| **Çift Dil (TR / EN) Desteği** | Yok | **1.0 / 10** | `proje_tasarim_dokumani.md` (s. 21–23) tek tık TR/EN hedefliyor ancak tüm metinler `TaskModel.cs`, Razor ve JS içinde sabit Türkçe. |
| **Analitik & Telemetri** | Yok | **0.0 / 10** | Görev tamamlama süresi, deneme sayısı, bırakma (drop-off) noktası veya hata örüntüsü ölçülmüyor. |
| **Ürün Dokümantasyonu** | Eksik | **3.0 / 10** | `README.md` tamamen boş (0 bayt); `proje_tasarim_dokumani.md` (15 görev), `mvp-planı.md` (10 görev) ve `ogrenim-ciktilari/*` (60 görev) birbiriyle çelişiyor. |
| **Genel Üretim Hazırlığı** | **Erken MVP** | **3.5 / 10** | Demo için hazır; gerçek okul/ev üretimi için 90 günlük disiplinli bir ürünleştirme döngüsü gerekli. |

---

## 2. Önceliklendirilmiş 30 / 60 / 90 Gün Ürün Yol Haritası

```mermaid
flowchart LR
    P1["0–30 Gün: Stabilizasyon & Pilot MVP\n(Atölye Fix, localStorage, PWA,\nGörev 22, İpucu/TTS, Temel Analitik)"] --> P2["31–60 Gün: Kalıcılık & Büyüme\n(PostgreSQL+Dapper, Öğretmen Paneli,\nYaş Modu, Bölüm 3 & 4)"]
    P2 --> P3["61–90 Gün: Ölçekleme & Tam Müfredat\n(Bölüm 5 & 6, Gelişmiş Atölye/Pixel,\nTR/EN i18n, Adaptif Analitik)"]
```

---

### 📅 1. Faz: 0–30 Gün — Stabilizasyon, Pilot Hazırlığı ve Temel Kalıcılık
*Amaç: Mevcut 22 görevi ve Serbest Atölye'yi hatasız, çevrimdışı çalışabilir ve bir okul/ev pilotunda ölçülebilir hale getirmek.*

| Öncelik | İş Paketi | İlgili Dosyalar | Çıktı / Kabul Kriteri |
|---|---|---|---|
| **P0** | **Serbest Atölye Kritik Hata Onarımı & Menü Bağlantısı** | `wwwroot/js/workshop.js`, `Views/Workshop/Index.cshtml`, `Views/Shared/_Layout.cshtml`, `Views/Home/Index.cshtml` | `window.atolye` → `window.workshop` düzeltmesi; üst menüde `🧪 Atölye` bağlantısı; tüm blok düzenleme/silme/döngü butonlarının sorunsuz çalışması. |
| **P0** | **Görev 22 Yeniden Tasarımı & Navigasyon Düzeltmeleri** | `wwwroot/js/tasks-chapter2/task22.js`, `Models/TaskModel.cs`, `Views/Task/Index.cshtml`, `Views/Chapter/Index.cshtml` | Görev 22'nin 5-bit ustalık sınavına (örn. 3 kademeli hedef) çevrilmesi; Çıkış butonunun `/Bolum`'e dönmesi; haritada görev başlığı ve kavram rozeti gösterimi. |
| **P0** | **İlerleme Kalıcılığı (`localStorage`) ve Kilit Modu** | `wwwroot/js/progress-manager.js` | `sessionStorage` → `localStorage` geçişi (sekme kapanınca ilerleme kaybolmaz); geliştirici/öğretmen serbest modu ile normal kademeli kilit açma modu ayrımı. |
| **P1** | **Püskül İpucu Balonu & Sesli Yönerge (TTS)** | `Views/Task/Index.cshtml`, `wwwroot/js/tasks.js` | `firca-fikir.svg` ile açılan isteğe bağlı yönerge + `@Model.Hint` paneli ve Web Speech API (`tr-TR`) seslendirme desteği. |
| **P1** | **PWA (Offline-First) Altyapısı** | `wwwroot/manifest.json`, `wwwroot/sw.js`, `Views/Shared/_Layout.cshtml` | Ana ekrana yüklenebilir PWA manifesti, statik varlık ve yerel font (Baloo 2 & Nunito self-host) önbelleklemesi ile internetsiz sınıf kullanımı. |
| **P1** | **Dokümantasyon Tekleştirme & Temel Olay Telemetrisi** | `README.md`, yeni `wwwroot/js/telemetry.js` | `README.md`'nin doldurulması; anonim görev başlama/bitirme/hata/süre olaylarının toplanması (pilot ölçümü için). |

---

### 📅 2. Faz: 31–60 Gün — Veritabanı Kalıcılığı, Öğretmen Paneli, Yaş Kademesi ve Bölüm 3–4
*Amaç: Bireysel tarayıcı oyunundan sınıf içi yönetilebilir eğitim platformuna geçiş ve 20 yeni görevle müfredatın %70'e çıkarılması.*

| Öncelik | İş Paketi | İlgili Dosyalar / Katman | Çıktı / Kabul Kriteri |
|---|---|---|---|
| **P0** | **PostgreSQL + Dapper Aktivasyonu & Anonim Sınıf Kodu** | `project-a.csproj` (s. 11–16), `Data/`, `Controllers/Api/` | KVKK/COPPA uyumlu **kişisel veri (PII) içermeyen** 6 haneli sınıf kodu + takma ad/avatar ile öğrenci oturumu; ilerlemenin sunucuda saklanması. |
| **P0** | **Öğretmen Paneli (Teacher Dashboard v1)** | Yeni `Controllers/TeacherController.cs`, `Views/Teacher/*` | Öğretmen girişi, sınıf oluşturma, öğrenci ilerleme ısı haritası (heatmap), görev/bölüm kilidi açma-kapama ve kazanım bazlı sınıf özeti. |
| **P1** | **Çift Kademeli Yaş Modu (7–9 Yaş vs. 10–14 Yaş)** | `Models/TaskModel.cs`, `Views/Shared/_Layout.cshtml`, `wwwroot/js/progress-manager.js` | `arayuz-prototipleri/*` dosyalarındaki `tierKids` / `tierPro` anahtarının ürüne taşınması: Bölüm 2'de benekli (7–9) vs sayısal (10–14) görünüm; Bölüm 1'de kod/koordinat izleyici (10–14). |
| **P1** | **3. Bölüm: Geometrik Dans ve Ritmik Döngüler (10 Görev)** | `ogrenim-ciktilari/bolum-3.md`, `arayuz-prototipleri/arayuz_bolum3_mandala.html`, `wwwroot/js/tasks-chapter3/*` | Görev 23–32: `Repeat N`, üçgen/kare/altıgen, sonsuz döngü, geri sayım, iç içe döngü (Mandala) ve `break` görevlerinin Macera Haritası'na (3. Biyom) eklenmesi. |
| **P1** | **4. Bölüm: Renklerin Şarkısı ve Akıllı Koşullar (10 Görev)** | `ogrenim-ciktilari/bolum-4.md`, `arayuz-prototipleri/arayuz_bolum4_kapi.html`, `wwwroot/js/tasks-chapter4/*` | Görev 33–42: `If`, `If-Else`, dinamik renk sensörü, `AND / OR / NOT` kapıları, `Switch-Case` ve otonom labirent çözücü (4. Biyom). |

---

### 📅 3. Faz: 61–90 Gün — Bölüm 5–6, Gelişmiş Atölye (Pixel/Blok Sentezi), Analitik ve Çift Dil (TR/EN)
*Amaç: 60+ görevlik tam müfredata ulaşmak, yaratıcı üretim ekosistemini açmak ve uluslararası/kurumsal ölçeğe hazır hale getirmek.*

| Öncelik | İş Paketi | İlgili Dosyalar / Katman | Çıktı / Kabul Kriteri |
|---|---|---|---|
| **P0** | **5. Bölüm: Ritim Ustası ve Fonksiyonlar (10 Görev)** | `ogrenim-ciktilari/bolum-5.md`, `arayuz-prototipleri/arayuz_bolum5_fonksiyon.html`, `wwwroot/js/tasks-chapter5/*` | Görev 43–52: Fonksiyon tanımlama/çağırma, nota & boyut parametreleri, merkezi debugging, `return`, callback pedi ve orkestrasyon. |
| **P0** | **6. Bölüm: Sihirli Sayaç ve Değişkenler (10 Görev)** | `ogrenim-ciktilari/bolum-6.md`, `arayuz-prototipleri/arayuz_bolum6_spiral.html`, `wwwroot/js/tasks-chapter6/*` | Görev 53–62: Değişkenler, `++`/`--`, `BPM` kaydırıcısı, string, boolean flag, müzikal spiral akümülatörü, `swap`, `clamp` ve Capstone oyunu. |
| **P1** | **Gelişmiş Atölye & Pixel/Blok Sentezi** | `Views/Workshop/Index.cshtml`, `wwwroot/js/workshop.js` | Atölye'ye iç içe döngü, koşul (`If`), özel fonksiyon, değişken blokları ve **piksel ızgara / ritim sekansörü** modu eklenmesi; eserleri PNG/JSON olarak kaydetme ve sınıfla paylaşma. |
| **P1** | **Çift Dil Altyapısı (TR / EN Lokalizasyon)** | `Resources/*.resx`, `wwwroot/js/i18n.js`, `Program.cs` | `proje_tasarim_dokumani.md` (s. 21–23) uyarınca tek tıkla tüm arayüz, görev yönergeleri ve Atölye bloklarının TR ↔ EN geçişi. |
| **P2** | **Öğrenme Analitiği & Adaptif İpucu Motoru** | Öğretmen Paneli + Backend Analitik API | Bir görevde 3+ başarısız deneme sonrası otomatik Püskül ipucu önerisi; sınıf bazında zorlanılan kavramların (örn. `Bitshift`, `Nested Loop`) tespiti ve PDF/CSV kazanım karnesi. |

---

## 3. Önerilen KPI (Temel Performans Göstergeleri) Çerçevesi

Ürünün pedagojik başarısını ve ürün-pazar uyumunu (Product-Market Fit) ölçmek için 5 kategoride somut KPI seti önerilmektedir:

| Kategori | KPI Metriği | Ölçüm Yöntemi | Pilot Hedef (30–60 Gün) | Üretim Hedefi (90+ Gün) |
|---|---|---|---|---|
| **Aktivasyon** | **İlk Görev Başlama Oranı** | Ana sayfadan `/Gorev/1` etkileşimine geçiş | ≥ %80 | ≥ %90 |
| **Aktivasyon** | **İlk Görev Tamamlama Süresi** | `task_start` → `task_complete` medyan süresi | ≤ 90 sn | ≤ 60 sn |
| **Etkileşim & Tutundurma** | **Bölüm 1 Tamamlama Oranı** | Görev 1'e başlayanların Görev 10'u bitirme oranı | ≥ %55 | ≥ %70 |
| **Etkileşim & Tutundurma** | **Haftalık Geri Dönüş (D7 Retention)** | Anonim öğrenci/cihaz bazlı 7. gün dönüşü | ≥ %25 | ≥ %40 |
| **Pedagojik Ustalık** | **İlk Denemede / Düşük İpucuyla Çözüm** | Görev başına ortalama hata sayısı & ipucu açma oranı | Görev başı ≤ 2.5 hata | Görev başı ≤ 1.8 hata |
| **Pedagojik Ustalık** | **Bölüm Sonu Final Başarı Oranı** | Final sınavlarında (Görev 10, 22, vb.) tamamlama | ≥ %70 | ≥ %85 |
| **Yaratıcı Üretim** | **Atölye Kullanım & Çalıştırma Oranı** | Aktif öğrencilerin `/Atolye`'de ≥ 1 program çalıştırması | ≥ %30 | ≥ %50 |
| **Öğretmen & Sınıf** | **Aktif Sınıf Haftalık Oturum** | Öğretmen paneli üzerinden haftada ≥ 1 ders işleyen sınıflar | 5–10 pilot sınıf | 50+ aktif sınıf |
| **Teknik & PWA** | **Çevrimdışı (Offline) Çalışma & Ses Gecikmesi** | SW cache hit oranı; Web Audio tepki gecikmesi | %95 cache · < 50ms ses | %99 cache · < 30ms ses |

---

## 4. Stratejik Riskler ve Azaltım Planı

1. **Kapsam Kayması Riski (60 Görev Yükü):** 40 yeni görevi tek seferde geliştirmek yerine her bölüm için **ortak motor şablonları** (Örn. Bölüm 3 için Turtle/Geometry Engine, Bölüm 4 için Logic Gate Engine, Bölüm 5–6 için Block/Variable Engine) kurularak görev başına geliştirme maliyeti %60 düşürülmelidir.
2. **Çocuk Gizliliği (KVKK / COPPA) Riski:** Öğretmen paneli ve veritabanı eklenirken öğrencilerden kesinlikle ad-soyad, e-posta, telefon veya doğum tarihi toplanmamalı; **Sınıf Kodu + Anonim Takma Ad / Avatar** modeli zorunlu tutulmalıdır.
3. **Sınıf İçi İnternet Kesintileri:** Okullardaki zayıf Wi-Fi nedeniyle PWA Service Worker ve yerel font/varlık paketlemesi 2. Faz beklenmeden **1. Fazda (0–30 Gün)** tamamlanmalıdır.
