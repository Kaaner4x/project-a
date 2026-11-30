# Arayüz (UI), CSS, Duyarlılık, Erişilebilirlik ve Çocuk Dostu UX Analizi

**Proje:** Püskül / Ritmik Kodlar (ASP.NET Core .NET 10 MVC)  
**Kapsam:** `Views/**/*`, `wwwroot/css/site.css`, `wwwroot/css/adventure-path.css`, `Views/Shared/_Layout.cshtml.css`, `GEMINI.md`  
**Rol:** Frontend & Oyun Motoru Denetimi

---

## 1. Yönetici Özeti

Püskül (Ritmik Kodlar), 7-14 yaş grubu çocuklar için renkli, 3B dokunsal düğmeli, oyunlaştırılmış ve görsel olarak çekici bir arayüz sunmaktadır. Tam ekran `100dvh` görev sahnesi, biyom temalı kıvrımlı macera haritası ve Püskül maskotu güçlü bir ürün kimliği oluşturur.

Bununla birlikte, kod tabanında **üretim kalitesini, erişilebilirliği ve bakım yapılabilirliği doğrudan etkileyen kritik eksikler** tespit edilmiştir:

- **CSS Sözdizimi Hatası ve Mega Dosya Borcu:** `wwwroot/css/site.css` **1.637 satır** uzunluğundadır (`GEMINI.md` Madde 2'deki 500-1000 satır sınırını aşmaktadır), **641. satırda fazladan kapanış parantezi (`}`)** içerir ve `adventure-path.css` (991 satır) ile çakışan ~280 satır eski kural barındırır.
- **Kritik Erişilebilirlik (WCAG 2.1) İhlalleri:** `_Layout.cshtml:5` içinde `maximum-scale=1.0, user-scalable=no` ile yakınlaştırma engellenmiştir; 2.628 satırlık toplam CSS içinde **hiç `:focus-visible` ve hiç `prefers-reduced-motion` kuralı** yoktur; tüm görev etkileşimleri klavye alternatifi olmadan yalnızca Canvas üzerindedir.
- **Ölü/Erişilemez Razor Kodu ve Eksik Gezinme:** `Views/Task/Index.cshtml:60-268` bloğu hem erişilemez `@if` dalları (`Model.Id > 11` içinde `Model.Id == 5..11`) hem de `d-none` + `aria-hidden="true"` çelişkisi içerir. Ayrıca Serbest Atölye (`/Atolye`) üst menüde (`_Layout.cshtml:34-41`) yer almamaktadır.
- **Çocuk UX Kırılmaları:** Görev 6'da yanlış tahminde "Tekrar İzle" denmesine rağmen ekranda tekrar izleme düğmesi yoktur; Serbest Atölye'deki dinamik blok düğmeleri (`window.atolye` hatası nedeniyle) çalışmamaktadır; ses kapatma tercihi sayfa geçişlerinde sıfırlanmaktadır.

---

## 2. Razor Görünümleri, Layout ve Navigasyon Mimarisi

### 2.1 Envanter

| Dosya | Satır | Görev / Durum |
| --- | ---: | --- |
| `Views/Shared/_Layout.cshtml` | 125 | Ana şablon, üst menü, footer, global script yükleyici |
| `Views/Shared/_Layout.cshtml.css` | 48 | Varsayılan ASP.NET şablonundan kalma ölü CSS |
| `Views/Home/Index.cshtml` | 68 | Karşılama (Hero) ekranı ve 20 uçuşan baloncuk |
| `Views/Chapter/Index.cshtml` | 204 | 1. ve 2. Bölüm biyomlu Macera Haritası |
| `Views/Task/Index.cshtml` | 364 | Tam ekran görev sahnesi + kutlama modalı |
| `Views/Workshop/Index.cshtml` | 243 | 3 sütunlu Scratch tarzı Serbest Atölye |
| `Views/Shared/Error.cshtml` | 25 | Varsayılan İngilizce ASP.NET hata şablonu |
| `Views/Home/Privacy.cshtml` | 6 | Varsayılan İngilizce ASP.NET gizlilik şablonu |

### 2.2 Güçlü Yönler

- **Görev Ekranı İzolasyonu:** `Views/Shared/_Layout.cshtml:18-54` ve `60-74` üzerinde `ViewData["IsTaskPage"]` bayrağı ile oyun sırasında üst navbar ve footer gizlenerek çocukların dikkati dağıtılmadan tam ekran odak sağlanır.
- **Türkçe Karakter Desteği:** `_Layout.cshtml:1` (`<html lang="tr">`) ve `_Layout.cshtml:11` (Baloo 2 & Nunito Latin-Ext) tipografi bütünlüğünü destekler.
- **Cache-Busting:** Script ve stil dosyalarında `asp-append-version="true"` tutarlı biçimde kullanılmıştır.

### 2.3 Tespit Edilen Sorunlar ve Kanıtlar

1. **Serbest Atölye Navigasyonda Yok (`Views/Shared/_Layout.cshtml:34-41` ve `64-68`):**
   - Üst menüde ve alt bilgide yalnızca `Ana Sayfa (/)` ve `Macera Haritası (/Bolum)` bağlantıları vardır. `/Atolye` bağlantısı yalnızca 22. görevin bitiminde (`Views/Task/Index.cshtml:37, 317`) görünür. Kullanıcılar ve öğretmenler Atölye'yi keşfedemez.
2. **Aktif Menü Durumu (`active`) İşaretlenmiyor (`Views/Shared/_Layout.cshtml:36-40`):**
   - `site.css:121` içinde `.nav-pill-link.active` tanımlı olmasına rağmen Razor şablonunda geçerli rota için `active` sınıfı veya `aria-current="page"` eklenmemektedir.
3. **Erişilemez ve Çelişkili Razor Bloğu (`Views/Task/Index.cshtml:60-268`):**
   - 60. satır `@if (Model.Id > 11)` koşulunu açar; ancak içerideki 69-122. satırlar `Model.Id == 5`, `6`, `7`, `8`, `9`, `11` kontrollerini içerir. Bu 54 satırlık Razor kodu **matematiksel olarak asla çalışamaz**.
   - Aynı kapsayıcı 63. satırda `<div class="task-controls-bar d-none" aria-hidden="true">` şeklindedir. 62. satırdaki yorum *"erişilebilirlik için DOM'da tutulur"* dese de `d-none` (`display: none`) ve `aria-hidden="true"` bu bloğu **hem ekran okuyuculardan hem görsel arayüzden tamamen gizler**.
4. **Global Script Şişkinliği (`Views/Shared/_Layout.cshtml:78-82`):**
   - `pixi.min.js` (445.4 KB), `canvas-engine.js`, `pixi-engine.js`, `audio-engine.js` ve `progress-manager.js` her sayfada (Ana Sayfa, Macera Haritası, Privacy, Error) koşulsuz yüklenir.
5. **Body İçinde `<link>` Kullanımı (`Views/Chapter/Index.cshtml:35`):**
   - `<link rel="stylesheet" href="~/css/adventure-path.css" />` doğrudan `<body>` içinde render edilmektedir; `_Layout.cshtml` içinde `@await RenderSectionAsync("Styles", required: false)` bölümü yoktur. Bu durum FOUC (Flash of Unstyled Content) ve HTML doğrulama uyarısına yol açar.
6. **İngilizce Varsayılan Şablonlar (`Views/Shared/Error.cshtml:1-25`, `Views/Home/Privacy.cshtml:1-6`):**
   - `GEMINI.md` Madde 4 (*"Arayüz tarafı tamamen Türkçe olmalıdır"*) kuralını ihlal eden, temizlenmemiş ASP.NET scaffold dosyaları projede durmaktadır.
7. **Geçersiz HTML5 İç İçe Yapı (`Views/Task/Index.cshtml:297-323`):**
   - `<button>` (`line 297`) içinde `<div>` (`line 298`) kullanılmıştır (HTML5 standardında `<button>` yalnızca phrasing content içerebilir). Ayrıca `aria-label="Tekrar Dene"` + görünür metin + `<span class="visually-hidden">Tekrar Dene</span>` üçlü tekrar oluşturmaktadır.
8. **Bootstrap 5 Projesinde Tailwind Sınıfları (`Views/Workshop/Index.cshtml:211`):**
   - `bg-white/95 backdrop-blur` sınıfları Bootstrap 5'te tanımlı değildir; bu nedenle canlı durum rozeti şeffaf/stilsiz arka planla render edilir.

---

## 3. CSS Mimarisi, Boyut ve Sürdürülebilirlik

### 3.1 Dosya Boyutları ve `GEMINI.md` Uyumluluğu

| Dosya | Satır | Boyut | Durum |
| --- | ---: | ---: | --- |
| `wwwroot/css/site.css` | 1.637 | 36,65 KB | **Mega dosya** (`GEMINI.md` Madde 2 ihlali: >1000 satır) |
| `wwwroot/css/adventure-path.css` | 991 | 25,14 KB | Sınırda; kullanılmayan HUD/dekor kuralları içeriyor |
| `Views/Shared/_Layout.cshtml.css` | 48 | 0,90 KB | Bağlanmamış / kullanılmayan şablon artığı |
| **Toplam** | **2.676** | **62,69 KB** | Modülerleştirme ve temizlik gerekiyor |

### 3.2 Kritik CSS Bulguları

1. **Sözdizimi Hatası — Fazladan Kapanış Parantezi (`wwwroot/css/site.css:640-641`):**
   - `@media (max-width: 576px)` bloğu 640. satırda kapanırken 641. satırda fazladan ikinci bir `}` bulunmaktadır. Tarayıcı hata kurtarma mekanizması çalışsa da CSS minifier/linter araçları kırılır ve sonraki kuralların ayrıştırılması risk altına girer.
2. **Çift Google Fonts Yüklemesi (`wwwroot/css/site.css:2` vs `Views/Shared/_Layout.cshtml:11`):**
   - `Baloo 2` ve `Nunito` fontları `_Layout.cshtml:11`'de `<link>` ile yüklenmesine rağmen `site.css:2`'de `@import url(...)` ile tekrar istenmektedir. CSS içi `@import` render-blocking etki yaratır.
3. **Eski ve Yeni Macera Haritası Çakışması (`site.css:1281-1559` vs `adventure-path.css:1-991`):**
   - `site.css` içinde ~280 satırlık eski `.adventure-*` kuralları bırakılmış, ardından `adventure-path.css` içinde bunları ezmek için daha yüksek seçicilik (`.adventure-biome .adventure-path-flow::before { content: none !important; }`, satır 350) ve `!important` kullanılmıştır.
4. **Ölü CSS Blokları:**
   - `site.css:1080-1089` (`.hero-giant-card`), `site.css:1271-1279` (`.btn-fun-hero`), `site.css:1561-1635` (`.giant-puskul-stage`, `.giant-puskul-halo`) mevcut HTML görünümlerinde kullanılmamaktadır.
   - `site.css:295-351` (`.celebration-sparkles-bg`, `.confetti-top-left` vb.) ve `site.css:499-510, 566-576, 652-675` (`.btn-retry-icon-box`, `.btn-next-arrow`, `.celebration-badge-icon`, `.btn-celebration`) `Views/Task/Index.cshtml`'deki güncel kutlama modalında yoktur.
   - `adventure-path.css:30-158` (`.adventure-progress-hud`, `.adventure-star-pill`, `.adventure-continue-btn`, `.adventure-progress-track`) ve `206-238` (`.biome-decor-layer`) `Views/Chapter/Index.cshtml`'de render edilmeyen ölü stillerdir.
5. **Çakışan `header` / `footer` Kuralları (`site.css:51-56` vs `site.css:1094-1106`):**
   - 51. satırda `header.sticky-top { position: sticky; z-index: 1040; }` tanımlanmışken 1094. satırda genel `header { position: relative; z-index: 10; }` ve `footer` tekrar tanımlanmıştır; özgüllük nedeniyle sticky bozulmasa da kırılgan bir cascade oluşturur.
6. **Aşırı `!important` Kullanımı:**
   - `site.css:1207-1241` (`.btn-fun-hero-giant` içinde 14 ardışık `!important`) ve `site.css:986-989` (`#taskCanvas`) bakım zorluğu yaratır.

---

## 4. Mobil ve Tablet Duyarlılık (Responsiveness) Analizi

### 4.1 Güçlü Yönler

- **Dinamik Viewport Desteği (`100dvh`):** `site.css:264-265, 288-289, 812-813, 821-822, 940-941, 1111-1112` ve `adventure-path.css:721-722` üzerinde `100vh` fallback + `100dvh` modern mobil tarayıcı adres çubuğu uyumu doğru uygulanmıştır.
- **Safe Area ve Dokunma Koruması:** `site.css:1000, 1054` (`env(safe-area-inset-bottom, 0px)`), `site.css:246, 979, 992` (`touch-action: none; user-select: none;`) canvas sürükleme sırasında sayfa kaymasını önler.
- **16:9 Oran Koruma:** `site.css:983-995` ile `#taskCanvas` yatay ve dikey tablet ekranlarında kırpılmadan ortalanır.

### 4.2 Tespit Edilen Boşluklar ve Riskler

1. **Üst Görev Çubuğu Dokunma Hedefleri Çok Küçük (`wwwroot/css/site.css:858-865`):**
   - `.task-header-btn` için `height: 34px; min-width: 34px;` tanımlanmıştır. Apple HIG (44×44px), Material Design (48×48px) ve WCAG 2.2 SC 2.5.8 / 2.5.5 kriterlerinin altındadır. 7-10 yaş grubu çocukların ince motor becerileri için üst bardaki `◀`, `▶`, `🔊` düğmeleri kolayca yanlış tıklanabilir.
2. **Yatay Telefon (Landscape) Ekranında Kutlama Modalı Bozulması (`wwwroot/css/site.css:643-676`):**
   - `@media (max-height: 500px)` kuralı `.celebration-box` için `padding: 0.85rem 1.25rem` uygular, ancak `.celebration-hero-backdrop` (height: `220px`, `position: absolute; top: 0`) küçültülmez veya gizlenmez! Sonuç olarak Püskül görseli başlık ve butonların arkasına/üstüne taşar. Ayrıca 671. satırdaki `.btn-celebration` sınıfı HTML'de artık mevcut değildir (gerçek sınıflar `.btn-celebration-retry` ve `.btn-celebration-next`).
3. **Serbest Atölye Mobil Kullanılabilirliği (`Views/Workshop/Index.cshtml:27-233`):**
   - Blok paleti (`col-lg-3`), kodlama alanı (`col-lg-4`) ve tuval (`col-lg-5`) mobilde dikey olarak üst üste yığılır. Çocuk blok eklemek için en üste, çalıştırıp sonucu görmek için 1200+ piksel aşağıya kaydırmak zorunda kalır.
   - `atolyeCanvas` (`500×500`) `canvas-engine.js:17-18` içinde sabit `style.width = '500px'; style.height = '500px'` alır; 360px-414px genişlikteki telefonlarda `max-width: 100%` yalnızca genişliği daraltırken `height: 500px` sabit kalır ve **tuval dikeyde ezilerek (aspect ratio bozulması) şekilleri çarpıtır!**
4. **Atölye Blok Kontrol Butonları Dokunmatik İçin Çok Küçük (`wwwroot/css/site.css:776-785`):**
   - `.btn-block-action` (`padding: 1px 6px; font-size: 0.75rem;`) yaklaşık 20×20px boyutundadır; tablette parmakla tıklamak oldukça zordur.
5. **Kıvrımlı Yol Yatay Taşma Riski (`adventure-path.css:938-950`):**
   - 641px–768px arası dar tablet/büyük telefonlarda `.curve-far-left` (`translateX(-160px)`) ve `.curve-far-right` (`translateX(160px)`) kartların (`max-width: 250px`) ekran kenarına çok yaklaşmasına yol açabilir (`@media (max-width: 640px)` eşiği 768px'e çekilmelidir).

---

## 5. Erişilebilirlik (a11y — WCAG 2.1) Analizi

| Kriter | Durum | Kanıt & Etki |
| --- | --- | --- |
| **SC 1.4.4 Metin Yeniden Boyutlandırma** | **BAŞARISIZ (Kritik)** | `_Layout.cshtml:5`: `maximum-scale=1.0, user-scalable=no` mobil yakınlaştırmayı (pinch-to-zoom) engeller. |
| **SC 2.4.7 Görünür Odak (Focus)** | **BAŞARISIZ (Yüksek)** | `site.css` ve `adventure-path.css` içinde **0 adet** `:focus` / `:focus-visible` kuralı vardır. Özel butonlar (`border: none`) klavye odağını belirsizleştirir. |
| **SC 2.3.3 Hareket Azaltma** | **BAŞARISIZ (Yüksek)** | **0 adet** `@media (prefers-reduced-motion: reduce)` kuralı. Ana sayfa ve macera haritasında 20 adet sürekli dönen/yükselen baloncuk + nabız animasyonları vestibüler hassasiyeti veya DEHB'si olan çocukları zorlayabilir. |
| **SC 2.1.1 Klavye Erişimi** | **BAŞARISIZ (Kritik)** | 22 görevin tamamı yalnızca `<canvas>` pointer olaylarına bağlıdır; `Views/Task/Index.cshtml:63` erişilebilir DOM kontrollerini `d-none` ve `aria-hidden="true"` ile tamamen kapatmıştır. |
| **SC 1.3.1 Başlık Hiyerarşisi** | **KISMEN BAŞARISIZ** | `Chapter/Index.cshtml`'de `<h1>` yok (`<h6>` satır 100, `<h3>` satır 118); `Workshop/Index.cshtml`'de `<h1>` yok (`<h2>` satır 15, `<h5>` satır 31). |
| **SC 2.4.3 Modal Odak Yönetimi** | **BAŞARISIZ (Orta)** | `#celebrationModal` (`Task/Index.cshtml:272`) ve `#chapterCheerModal` (`Chapter/Index.cshtml:178`) açıldığında odağı modal içine taşımaz, odak tuzağı (focus trap) ve `Escape` tuşu ile kapatma yoktur. |
| **SC 4.1.3 Durum Mesajları** | **KISMEN BAŞARISIZ** | `#taskHUD` (`Task/Index.cshtml:56`) `d-none aria-hidden="true"` olduğu için ekran okuyucuya canlı geri bildirim (`aria-live="polite"`) iletilmez. `#interpreterStatus` (`Workshop/Index.cshtml:213`) de `aria-live` özniteliğine sahip değildir. |
| **Renk Körlüğü (SC 1.4.1)** | **RİSKLİ** | Görev 7 (`task7.js:228-230`) mor ve sarı kapıları yalnızca renkle ayırt eder (şekil/sembol farkı yoktur; ses sinyali ikincil destek sağlar ancak ses kapalıysa tek ayrım renktir). |

---

## 6. Çocuk Dostu UX (7-14 Yaş) Analizi

### 6.1 Güçlü Yönler

- **Sıcak Maskot ve Pozitif Dil:** Püskül karakteri, kutlama modalındaki 7 farklı teşvik edici Türkçe mesaj (`tasks.js:215-223`) ve hata durumunda ceza yerine merak uyandıran yumuşak geri bildirimler pedagojik açıdan çok başarılıdır.
- **Biyom Hikayeleştirme:** 1. Bölüm (*Ritim Çayırı*) aydınlık/doğal, 2. Bölüm (*İkili Kod Devresi*) uzay/neon temalı olup ilerleme hissini güçlendirir.
- **Minimal Görev Ekranı:** Oyun sırasında metin yığını yerine doğrudan görsel/dokunsal etkileşim öne çıkarılmıştır.

### 6.2 Kritik UX Sorunları

1. **Görev 6'da "Tekrar İzle" Çıkmazı (`tasks-chapter1/task6.js:129` + `Views/Task/Index.cshtml:60`):**
   - Yıldız sayfa açıldıktan 400ms sonra otomatik döner. Çocuk kaçırırsa veya yanlış tahmin ederse HUD *"Tekrar İzle'ye basıp turları tekrar sayabilirsin!"* der; ancak ne tuvalde ne de görünür DOM'da **Tekrar İzle düğmesi vardır**. Çocuk sayfayı yenilemek zorunda kalır.
2. **Serbest Atölye Düzenleme Düğmeleri Çalışmıyor (`workshop.js:295-325` vs `Workshop/Index.cshtml:240`):**
   - Blok silme, yukarı/aşağı taşıma, döngü sayısı değiştirme ve döngüden çıkma düğmeleri `window.atolye` çağırır, oysa görünüm `window.workshop` tanımlar. Çocuk eklediği bir bloğu silemez veya sıralayamaz.
3. **Görev Çıkış Düğmesi Yanlış Yere Gidiyor (`Views/Task/Index.cshtml:11`):**
   - `◀ Çıkış` bağlantısı `/Bolum` (Macera Haritası) yerine `/` (Ana Sayfa) adresine yönlendirir; çocuk haritaya dönmek için fazladan bir tıklama daha yapmak zorundadır.
4. **Haritada Görev Adları ve İlerleme Özeti Eksik (`Views/Chapter/Index.cshtml:100, 157`):**
   - Her düğüm yalnızca `Görev 1`, `Görev 2` yazar; `Model` içinde zaten gelen `@task.Title` ve `@task.Concept` gösterilmez. Ayrıca `adventure-path.js` tarafından beklenen ilerleme çubuğu/yıldız sayacı DOM'dan kaldırıldığı için çocuk toplam kaç yıldız topladığını göremez.
5. **Ses Tercihi Sayfalar Arasında Korunmuyor (`_Layout.cshtml:85-120` + `audio-engine.js:10`):**
   - Çocuk veya öğretmen sınıf ortamında sesi kapattığında, bir sonraki göreve geçince ses tekrar **Açık** olarak başlar.
6. **Görev 1 Başarı Rozetinde İngilizce Metin (`tasks-chapter1/task1.js:120, 179`):**
   - Tuval üzerinde `OK ✓` yazmaktadır; Türkçe arayüz standardı (`GEMINI.md` Madde 4) gereği `Tamam ✓` veya yalnızca `✓` tercih edilmelidir.

---

## 7. Önceliklendirilmiş Aksiyon Planı

### P0 — Acil (Fonksiyonel Kırılma & Kritik Erişilebilirlik)

1. **`Views/Shared/_Layout.cshtml:5`:** `maximum-scale=1.0, user-scalable=no` ifadelerini kaldırıp standart `<meta name="viewport" content="width=device-width, initial-scale=1.0" />` yapın.
2. **`wwwroot/css/site.css:641`:** Fazladan kapanış parantezini (`}`) silin; `site.css:2`'deki yinelenen Google Fonts `@import` satırını kaldırın.
3. **`Views/Workshop/Index.cshtml:240` / `workshop.js:295-325`:** `window.atolye` referanslarını `window.workshop` (veya event delegation) ile hizalayın.
4. **`tasks-chapter1/task6.js`:** Tuval içine dokunmatik "🔄 Tekrar İzle" düğmesi ekleyin (Görev 9'daki `replayBtn` deseniyle tutarlı).
5. **`Views/Workshop/Index.cshtml:208` + `canvas-engine.js:16-19`:** `atolyeCanvas` için mobil ekranlarda `aspect-ratio: 1 / 1; width: 100%; height: auto;` korumasını ekleyin.

### P1 — Yüksek Öncelik (UX, a11y ve Mimari Temizlik)

6. **Erişilebilirlik Temelleri:** Tüm buton/linkler için `:focus-visible` halkası ve tüm sonsuz animasyonlar için `@media (prefers-reduced-motion: reduce)` kuralı ekleyin.
7. **Dokunma Hedefleri:** `.task-header-btn` (`site.css:858`) boyutunu en az `44px × 44px`, `.btn-block-action` (`site.css:776`) boyutunu en az `36px × 36px` yapın.
8. **Navigasyon ve Yönlendirme:** `_Layout.cshtml:34-41`'e `🧪 Serbest Atölye (/Atolye)` bağlantısını ve aktif sayfa `aria-current="page"` desteğini ekleyin; `Views/Task/Index.cshtml:11` çıkış bağlantısını `/Bolum` yapın.
9. **Ölü Kod Temizliği:** `Views/Task/Index.cshtml:60-268` içindeki erişilemez Razor bloklarını temizleyin; ekran okuyucular için gerçek bir `visually-hidden` + `aria-live="polite"` durum bölgesi ve klavye kısayolları sağlayın. `Error.cshtml` ve `Privacy.cshtml` dosyalarını Türkçeleştirin.
10. **Landscape Kutlama Modalı (`site.css:643-676`):** `max-height: 500px` altında `.celebration-hero-backdrop` yüksekliğini/görünürlüğünü düzenleyin ve eski `.btn-celebration` seçicisini güncelleyin.

### P2 — Orta Öncelik (CSS Modülerleştirme & Cilalama)

11. **`site.css` Bölünmesi:** 1.637 satırlık `site.css` dosyasını `base.css` (token/tipografi), `layout.css` (navbar/footer), `home.css`, `task-screen.css`, `celebration-modal.css` ve `workshop.css` olarak ayırın; `site.css:1281-1559` arasındaki eski `.adventure-*` kurallarını ve kullanılmayan sınıfları silin.
12. **`Styles` Section:** `_Layout.cshtml` içine `@await RenderSectionAsync("Styles", required: false)` ekleyip `adventure-path.css` bağlantısını `<head>` içine taşıyın.
13. **Renk Körlüğü Desteği:** Görev 7'deki mor/sarı kapılara ayırt edici geometrik simgeler (örn. daire/üçgen) ekleyin.
