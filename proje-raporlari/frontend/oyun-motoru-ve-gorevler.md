# Oyun Motoru, Ses Motoru, Görev Modülleri ve Teknik Borç Analizi

**Proje:** Püskül / Ritmik Kodlar (ASP.NET Core .NET 10 MVC)  
**Kapsam:** `wwwroot/js/*.js`, `wwwroot/js/tasks-chapter1/*`, `wwwroot/js/tasks-chapter2/*`, `wwwroot/lib/pixi/pixi.min.js`, `GEMINI.md`  
**Rol:** Frontend & Oyun Motoru Denetimi

---

## 1. Yönetici Özeti

Püskül'ün istemci tarafı oyun mimarisi, 1. Bölüm (10 görev) ve 2. Bölüm (12 görev) için harici asset bağımlılığı olmayan, tamamen prosedürel **Canvas2D + Web Audio API** tabanlı bir motor üzerine kurulmuştur. Görevlerin `tasks-chapter1/task1..10.js` ve `tasks-chapter2/task11..22.js` şeklinde modülerleştirilmiş olması `GEMINI.md` Madde 1 (SRP) yönünde önemli bir kazanımdır.

Ancak derinlemesine kod incelemesi **3 kritik üretim hatası/verimsizliği** ve önemli teknik borç kalemleri ortaya koymuştur:

1. **Serbest Atölye Kritik Runtime Hatası (P0):** `wwwroot/js/workshop.js:295-325` içindeki tüm dinamik blok yönetim butonları `window.atolye.*` çağırır; fakat `Views/Workshop/Index.cshtml:240` yalnızca `window.workshop` nesnesini oluşturur. Blok silme, sıralama ve döngü düzenleme butonları tıklanınca `TypeError` fırlatır.
2. **445,4 KB Ölü PixiJS Yükü ve Hatalı Motor Kodu (P0):** `wwwroot/lib/pixi/pixi.min.js` (445,4 KB) her sayfada senkron yüklenmesine rağmen `PixiEngine` / `PIXI` **projede hiçbir yerde kullanılmamaktadır**. Üstelik `pixi-engine.js:12` ve `pixi-engine.js:23` içinde çalışma zamanında kırılacak operatör önceliği ve fonksiyon çağrısı hataları vardır.
3. **Yaşam Döngüsü, Performans ve Mimari Borç (P1):** `TaskEngine` sınıflarında `destroy()` mekanizması yoktur (`requestAnimationFrame` ve `window` dinleyicileri hiç temizlenmez); `tasks-section2.js` (758 satır) `TaskEngine.prototype` üzerine monkey-patching uygular; animasyonlar `deltaTime` yerine FPS bağımlı çalışır; `ProgressManager.isTaskUnlocked()` geliştirme bypass'ı (`return true`) üretim kodunda açık kalmıştır.

---

## 2. JavaScript Kod Tabanı Envanteri

| Modül / Grup | Dosya Sayısı | Toplam Satır | Boyut (KB) | Sorumluluk |
| --- | ---: | ---: | ---: | --- |
| `canvas-engine.js` | 1 | 399 | 12,83 | HiDPI Canvas, pointer koordinatı, Püskül/yıldız/bulut/güneş, `ParticleSystem` |
| `audio-engine.js` | 1 | 413 | 13,26 | Web Audio API pentatonik & röle/bip sentezleyici (`window.RhythmMixer`) |
| `pixi-engine.js` (+ `pixi.min.js`) | 2 | 176 (+min) | 5,59 (+445,4) | **Kullanılmayan** PixiJS sarmalayıcı + kütüphane |
| `progress-manager.js` | 1 | 157 | 4,74 | `sessionStorage` görev ilerleme yöneticisi |
| `adventure-path.js` | 1 | 260 | 10,63 | Macera haritası düğüm durumları ve SVG Bezier yol çizici |
| `tasks.js` | 1 | 286 | 9,57 | `TaskEngine` çekirdeği ve 1. Bölüm delegasyonu |
| `tasks-section2.js` | 1 | 758 | 26,10 | 2. Bölüm devre çizim primitifleri + `TaskEngine` prototype monkey-patch |
| `tasks-chapter1/task1..10.js` | 10 | 2.235 | 99,60 | 1. Bölüm etkileşimli görev modülleri (75–326 satır/dosya) |
| `tasks-chapter2/task11..22.js` | 12 | 1.879 | 80,69 | 2. Bölüm ikilik (binary) devre görev modülleri (111–293 satır/dosya) |
| `workshop.js` | 1 | 656 | 24,92 | Serbest Atölye blok arayüzü ve `async` AST yorumlayıcısı |
| `site.js` | 1 | 4 | 0,23 | Boş ASP.NET şablon dosyası |

---

## 3. Canvas2D Motoru (`canvas-engine.js` & `tasks-section2.js`)

### 3.1 Güçlü Yönler

- **HiDPI Süper-Örnekleme (`canvas-engine.js:11-28`):** `Math.max(window.devicePixelRatio || 1, 2)` ile Retina ve standart ekranlarda keskin vektörel çizim elde edilir.
- **Sağlam Dokunmatik/Fare Eşlemesi (`canvas-engine.js:34-76`):** `getPointerPos()` metodu `touches`, `changedTouches`, `targetTouches` ve `clientX/Y` durumlarını kapsar; sıfır boyut koruması ve mantıksal koordinata clamp uygulaması güvenlidir.
- **Zengin Devre Primitifleri (`tasks-section2.js:15-546`):** `drawBulb`, `drawSwitch`, `drawWire`, `drawBinaryHeader`, `drawPowerBus`, `drawCircuitButton`, `drawBatteryUnit`, `drawDigitalPanel` tutarlı görsel dil sunar.

### 3.2 Tespit Edilen Sorunlar

1. **Yüklü Olmayan `Fredoka` Fontu (33 Referans):**
   - `tasks-section2.js` (`142, 169, 238, 313, 356, 361, 437, 481, 530, 542`) ve birçok görev modülü (`task6.js`, `task7.js`, `task8.js`, `task9.js`, `task11.js`, `task17.js`, `task20.js`, `task22.js`) Canvas fontu olarak `'Fredoka, Nunito, sans-serif'` kullanır. Oysa projede yalnızca `Baloo 2` ve `Nunito` yüklenmektedir (`_Layout.cshtml:11`). Tarayıcı sessizce `Nunito`'ya düşer ve tipografi tasarım tutarlılığı bozulur.
2. **Çizim Primitiflerinin Kopyalanması (`tasks-chapter2/task11.js:138-247`):**
   - `task11.js` içindeki `_drawBattery` ve `_drawDigitalDisplay` fonksiyonları, `tasks-section2.js:447-546`'daki `CanvasEngine.drawBatteryUnit` ve `CanvasEngine.drawDigitalPanel` fonksiyonlarının birebir kopyasıdır (DRY ihlali).
3. **Sürekli Yeniden Çizilen Arka Plan Izgarası (`tasks.js:268-282`):**
   - `_drawBackgroundGrid()` her karede (60 FPS) iç içe döngüyle **231 adet `beginPath() + arc() + fill()`** çağrısı yapar (`21 × 11` nokta). Statik bir arka plan katmanı offscreen canvas / pattern önbelleğine alınarak CPU çizim yükü düşürülebilir.
4. **Canvas `roundRect` Tarayıcı Uyumluluğu:**
   - `ctx.roundRect(...)` tüm görevlerde yoğun biçimde kullanılmaktadır (Chrome 99+, Safari 15.4+, Firefox 112+). Eski okul tabletlerinde (iOS 14 / eski Android WebView) `TypeError` riski için kısa bir polyfill bulunmamaktadır.
5. **Workshop Canvas Boyut Ezilmesi (`canvas-engine.js:16-19`):**
   - `setupHiDPI` içinde `canvas.id !== 'taskCanvas'` koşuluyla `atolyeCanvas` üzerine sabit `style.width = '500px'; style.height = '500px'` atanır; dar ekranlarda `max-width: 100%` devreye girdiğinde yükseklik 500px kalır ve kare tuval dikdörtgene ezilir.

---

## 4. PixiJS Entegrasyonu Analizi (`pixi-engine.js` & `pixi.min.js`)

- **Tamamen Ölü Bağımlılık:** Tüm proje tarandığında `PixiEngine` ve `PIXI` sembollerine `wwwroot/js/pixi-engine.js` dışında **0 referans** vardır. Buna rağmen `Views/Shared/_Layout.cshtml:78` ve `82` her sayfa isteğinde **445,4 KB** `pixi.min.js` + `pixi-engine.js` yükler.
- **Kritik Mantık Hatası #1 (`wwwroot/js/pixi-engine.js:23`):**
  ```js
  if (!typeof PIXI === 'undefined') {
  ```
  Operatör önceliği nedeniyle `!typeof PIXI` her zaman `false` olur; `false === 'undefined'` daima `false` döner. `PIXI` yüklenmediğinde koruma bloğu çalışmaz ve 43. satırda `ReferenceError` oluşur. (Doğrusu: `if (typeof PIXI === 'undefined')`).
- **Kritik Mantık Hatası #2 (`wwwroot/js/pixi-engine.js:12`):**
  ```js
  return typeof PIXI !== 'undefined' && PIXI.utils && !PIXI.utils.isWebGLSupported ? false : (typeof PIXI !== 'undefined');
  ```
  `PIXI.utils.isWebGLSupported` bir fonksiyondur; çağrılmadığı (`()`) için `!PIXI.utils.isWebGLSupported` her zaman `false` olur ve WebGL desteği hiç kontrol edilmez.
- **Yönetilmeyen `rAF` (`wwwroot/js/pixi-engine.js:141-154`):** `container.hop()` PixiJS ticker yerine çıplak `requestAnimationFrame` kullanır ve çoklu tıklamada `origY` kaymasına (drift) yol açar.

**Öneri:** PixiJS aktif bir yol haritası parçası değilse `_Layout.cshtml`'den ve `wwwroot/lib/pixi`'den kaldırılmalıdır; gelecekte kullanılacaksa yalnızca ilgili sayfalarda lazy-load edilmeli ve 12. ile 23. satırlardaki hatalar düzeltilmelidir.

---

## 5. Web Audio API Ses Motoru (`audio-engine.js`)

### 5.1 Güçlü Yönler

- Harici ses dosyası gerektirmeyen, 3 katmanlı (fundamental + 2x harmonik + 3x çan transient) + Biquad alçak geçiren filtreli marimba/celesta sentezleyici çocuk dostu ve kulak yormayan bir tını üretir (`audio-engine.js:94-171`).
- `playSuccess()` için 1500ms debounce koruması (`audio-engine.js:191-195`) mükerrer başarı melodisini önler.
- 2. Bölüm için mekanik röle tıkırtısı (`playRelayClick`) ve dijital bip (`playDigitalBeep`) ayrı ses kimliği sağlar.

### 5.2 Tespit Edilen Sorunlar

1. **`type` Parametresi Yoksayılıyor (`audio-engine.js:94, 123`):**
   - `playNote(noteOrFreq, duration = 0.55, type = 'sine', volume = 0.38)` imzasında `type` parametresi kabul edilir (`tasks-chapter1`, `workshop.js` ve `adventure-path.js` sıkça `'triangle'` veya `'sawtooth'` gönderir), ancak 123. satırda `osc.type = 'sine';` sabit kodlandığı için parametre tamamen etkisizdir.
2. **Sessiz (Mute) Tercihi Kalıcı Değil (`audio-engine.js:10, 61-69`):**
   - `this.muted = false;` bellek içi tutulur (`localStorage`/`sessionStorage` yok). Kullanıcı sesi kapattığında başka bir sayfaya/göreve geçince ses yeniden açılır.
3. **`setTimeout` ile Müzikal Zamanlama (`audio-engine.js:179, 205, 320, 378`):**
   - `playChord`, `playSuccess`, `playRelayClick` ve `playSparkle` akor/arpej gecikmeleri için Web Audio API'nin örnek-hassas `ctx.currentTime + offset` zamanlaması yerine `setTimeout` kullanır. Ana iş parçacığı yoğun olduğunda ritmik titreme (jitter) oluşur.
4. **2. Bölüm Ses Tasarımı Çelişkisi (`tasks-section2.js:7` vs `tasks.js:199`):**
   - `tasks-section2.js:7` *"Strictly NO musical notes or sound scales"* dese de `TaskEngine.triggerComplete()` (`tasks.js:199`) 2. Bölüm görevleri bittiğinde de pentatonik `playSuccess()` melodisini çalar.

---

## 6. Modüler Görev Mimarisi (Bölüm 1 ve Bölüm 2)

### 6.1 Mimari Değerlendirme

- **Başarılı Ayrıştırma:** 22 görevin her birinin kendi IIFE modül dosyasında (`TaskChapter1Modules[1..10]`, `TaskChapter2Modules[11..22]`) `initState`, `handlePointerDown/Move/Up`, `render` sözleşmesiyle yazılması okunabilirliği ve SRP uyumunu ciddi biçimde iyileştirmiştir.
- **2. Bölüm Zamanlayıcı Disiplini:** `task11.js`–`task22.js` dosyalarının tamamı yeni bir `completeTimer` kurmadan önce `clearTimeout(s.completeTimer)` çağırır ve callback içinde koşulu yeniden doğrular; bu, hızlı tıklama kaynaklı yanlış tamamlamaları başarıyla önler.

### 6.2 Mimari ve Teknik Borç Bulguları

1. **Prototype Monkey-Patching (`wwwroot/js/tasks-section2.js:556-637`):**
   - `tasks-section2.js`, `TaskEngine.prototype` metodlarını (`_initTaskState`, `handlePointerDown/Move/Up`, `loop`) çalışma zamanında sarmalayarak ezer. Bu yaklaşım `GEMINI.md` Madde 1 (OCP) ilkelerine aykırıdır ve hata ayıklamayı zorlaştırır. Bunun yerine tek bir `TaskRegistry` (`registerTask(id, module)`) kullanılmalıdır.
2. **Bölümler Arası Tutarsız Zaman Adımı (`tasks.js:247` vs `tasks-section2.js:626`):**
   - 1. Bölümde `this.time++` (kare sayısı), 2. Bölümde `this.time += 0.03` artırılır. Her ikisi de `deltaTime` kullanmadığı için **120Hz/144Hz ekranlarda animasyonlar 2x–2.4x hızda çalışır**.
3. **Gereksiz Çoklu Script Yüklemesi (`Views/Task/Index.cshtml:329-358`):**
   - Tek bir görev açıldığında bile (ör. `/Gorev/1`) `tasks-section2.js` (26 KB) + 1. Bölümün **10 görev dosyasının tamamı** (veya 2. Bölümde **12 görev dosyasının tamamı**) ayrı `<script>` etiketleriyle yüklenir. Yalnızca aktif görev modülü (`~/js/tasks-chapter@(Model.ChapterId)/task@(Model.Id).js`) yüklenmelidir.
4. **14 Adet Eski Uyumluluk Aliası (`tasks-section2.js:695-750`):**
   - `lightUpBulb`, `resetBaskets`, `playMelodicScale`, `connectDominoWire`, `startMasterSymphony` gibi artık kullanılmayan eski konseptlere ait 14 proxy metod dosya boyutunu şişirmektedir (`tasks-section2.js` toplam 758 satır).
5. **Görev 6 Tekrar İzle Eksikliği (`tasks-chapter1/task6.js:129-150`):**
   - Kullanıcı yanlış tahminde bulunduğunda tekrar izleme çağrısı yapabileceği bir tuval düğmesi yoktur.
6. **Görev 8 Ölü DOM Manipülasyonu (`tasks-chapter1/task8.js:50-60`):**
   - `#passTunnelBtn` öğesini arayıp sınıflarını değiştirir; ancak bu buton `Views/Task/Index.cshtml:60`'ta erişilemez daldadır.

---

## 7. Serbest Atölye Motoru (`workshop.js`)

| Bulgu | Önem | Kanıt | Etki |
| --- | --- | --- | --- |
| **`window.atolye` Tanımsız (Kırık Butonlar)** | **P0 Kritik** | `workshop.js:295, 311, 312, 313, 314, 323, 325` vs `Workshop/Index.cshtml:240` (`window.workshop`) | Dinamik oluşturulan tüm Sil, Yukarı/Aşağı Taşı, Döngüden Çıkar, Döngüden Çık ve `+/-` butonları tıklandığında `TypeError` verir ve çalışmaz. |
| **Eşzamanlı Çalıştırma Yarış Durumu** | **P1 Yüksek** | `workshop.js:382-421, 560-562` | `stopExecution()` anında `isRunning = false` yapar ancak bekleyen `await _wait(this.speed)` iptal edilmez. Kullanıcı hemen tekrar "Çalıştır"a basarsa iki yürütme döngüsü çakışır ve ilk `finally` bloğu ikinci koşunun durumunu bozar. |
| **Tailwind Sınıf Sızıntısı** | **P2 Orta** | `workshop.js:307, 322, 361` | `ring-4`, `bg-black/25`, `text-white/70` Bootstrap 5'te yoktur; döngü sayacı ve boş döngü ipucu stilleri uygulanmaz. |
| **İngilizce Şablon Adı Sızıntısı** | **P2 Orta** | `workshop.js:651` | `'square'`, `'triangle'`, `'star'`, `'musicScale'` ham İngilizce anahtarları çocuk arayüzüne basılır (`GEMINI.md` Madde 4 ihlali). |
| **Mega Dosya Sınırı** | **P2 Orta** | `workshop.js` (656 satır) | DOM render, AST düzenleme, yorumlayıcı (interpreter) ve hazır şablonlar tek sınıfta toplanmıştır. |

---

## 8. İlerleme Yönetimi ve Macera Haritası (`progress-manager.js`, `adventure-path.js`)

1. **Üretimde Açık Kalan Geliştirme Bypass'ı (`progress-manager.js:68-70` & `adventure-path.js:209-213`):**
   - `ProgressManager.isTaskUnlocked()` koşulsuz `return true;` döner ve `updateChapterGate()` kapıyı koşulsuz açık işaretler. Kilitli görev/bölüm ilerleme mekaniği fiilen devre dışıdır.
2. **Oturum Kapanınca İlerleme Kaybı (`progress-manager.js:14, 45, 136`):**
   - `sessionStorage` kullanıldığı için çocuk tarayıcı sekmesini kapattığında tüm tamamladığı görevler silinir. Kalıcılık için `localStorage` (isteğe bağlı öğretmen sıfırlama butonuyla) daha uygundur.
3. **ProgressManager'ı Baypas Eden Tekrarlı Depolama (`adventure-path.js:231-246`):**
   - `ProgressManager.hasCelebratedChapter()` ve `markChapterCelebrated()` (`progress-manager.js:119-141`) yazılmış olmasına rağmen `adventure-path.js` bunları kullanmak yerine doğrudan `sessionStorage.getItem('puskul_cheer_ch1_shown')` kullanır.
4. **Ölü DOM Referansları (`adventure-path.js:11-15, 42`):**
   - `#adventureProgressFill`, `#adventureStarText`, `#adventurePercentBadge`, `#adventureContinueBtn`, `#adventureContinueLabel` ve `#puskulIndicator-${taskId}` öğeleri `Views/Chapter/Index.cshtml`'de mevcut değildir; ilgili kod blokları boşa çalışır.

---

## 9. Performans, Bellek ve Zamanlayıcı Yaşam Döngüsü Analizi

| Dosya | `setTimeout` | `setInterval` | `clear*` | `rAF` | `cancelRAF` | `window` Listener | Risk Değerlendirmesi |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `tasks.js` | 0 | 0 | 0 | 1 | **0** | 2 (`pointerup/cancel`) | `destroy()` yok; görev tamamlansa bile 60 FPS `loop()` sonsuza dek çalışır (mobil pil tüketimi). |
| `tasks-section2.js` | 0 | 0 | 0 | 1 | **0** | 0 | `tasks.js` ile aynı; sonsuz `loop()` ve `deltaTime` yok. |
| `task5.js` | 0 | **1** | 1 | 0 | 0 | 0 | `clearObstacle()` içindeki `setInterval(..., 30)` handle'ı saklanmaz; sayfa/motor yeniden başlatılsa durdurulamaz. |
| `task6.js` | 2 | 0 | **0** | **2** | **0** | 0 | Ana `loop()` yanında ikinci yönetilmeyen `rAF` (`step`); 120Hz ekranda yıldız 2x hızlı döner. |
| `task8.js` | 2 | 0 | **0** | **2** | **0** | 0 | `passThroughTunnel()` içinde ikinci `rAF` (`glide`); FPS bağımlı hız. |
| `task9.js` | 6 | 0 | 1 | 0 | 0 | 0 | `demoTimeoutIds` takip ediliyor (iyi), ancak `pressPianoKey` içindeki 2 `setTimeout` (`117, 136`) takip edilmiyor. |
| `task11..22.js` | 1/dosya | 0 | 1–3/dosya | 0 | 0 | 0 | `completeTimer` temizliği tüm dosyalarda tutarlı uygulanmış (iyi). |
| `adventure-path.js` | 2 | 0 | 1 | 2 | 0 | 1 (`resize`) | Resize debounce mevcut (iyi); `destroy()` yok. |
| `workshop.js` | 1 | 0 | **0** | 0 | 0 | 0 | `_wait()` iptal edilemiyor; yarış durumuna yol açıyor. |

**Öne Çıkan Performans İyileştirme Fırsatları:**
- **Sayfa Yükü (-445 KB):** Kullanılmayan `pixi.min.js` ve `pixi-engine.js`'nin `_Layout.cshtml`'den kaldırılması ilk yükleme ve JS parse süresini ciddi ölçüde düşürür.
- **Görev Başına HTTP İsteği (-9 ila -11 istek):** `Views/Task/Index.cshtml`'de yalnızca geçerli `@Model.Id` görev scriptinin yüklenmesi.
- **Pil ve GPU Tasarrufu:** `document.visibilityState === 'hidden'` olduğunda ve kutlama modalı açıldığında `requestAnimationFrame` döngüsünün duraklatılması.

---

## 10. Önceliklendirilmiş İyileştirme Yol Haritası

### P0 — Acil

1. **`wwwroot/js/workshop.js:295-325`:** Tüm `window.atolye.*` inline `onclick` çağrılarını kaldırıp `#workspaceArea` üzerinde event delegation (`data-action`, `data-block-id`) veya `window.workshop` ile değiştirin.
2. **`Views/Shared/_Layout.cshtml:78, 82` + `pixi-engine.js`:** Kullanılmayan `pixi.min.js` (445,4 KB) ve `pixi-engine.js` yüklemesini kaldırın (veya `pixi-engine.js:12, 23` hatalarını düzeltip yalnızca gerektiğinde yükleyin).
3. **`wwwroot/js/workshop.js:382-425, 560-562`:** `runProgram()` için bir `executionToken` / `AbortController` ve iptal edilebilir `_wait()` ekleyerek Durdur → Çalıştır yarış durumunu giderin.

### P1 — Yüksek Öncelik

4. **Tekil Görev Kayıt Defteri (`TaskRegistry`):** `tasks-section2.js`'deki `TaskEngine.prototype` monkey-patching yapısını kaldırın; 2. Bölüm çizim yardımcıları için `canvas-circuit-primitives.js` ayırın ve `TaskEngine`'i tek bir kayıt defterinden besleyin.
5. **Seçici Script Yükleme (`Views/Task/Index.cshtml:329-358`):** Yalnızca aktif görevin script dosyasını (`task@(Model.Id).js`) ve yalnızca 2. Bölümde devre primitiflerini yükleyin.
6. **Yaşam Döngüsü ve `deltaTime`:** `TaskEngine.destroy()` metodunu ekleyin (`cancelAnimationFrame`, `removeEventListener`, aktif timer temizliği); `loop(timestamp)` içinde `deltaTime` hesaplayıp `task5.js` (`setInterval`), `task6.js` ve `task8.js` (ikincil `rAF`) animasyonlarını ana döngüye taşıyın.
7. **Ses Motoru İyileştirmeleri (`audio-engine.js`):** `muted` durumunu `localStorage`'a kaydedip sayfa açılışında `_Layout.cshtml` düğmesiyle senkronize edin; `playNote` içindeki `type` parametresini bağlayın veya imzadan çıkarın; akor/melodi zamanlamasını `ctx.currentTime + offset` ile yapın.
8. **İlerleme ve Kilit Yönetimi (`progress-manager.js`, `adventure-path.js`):** Üretim öncesi `isTaskUnlocked()` kilit mantığını konfigürasyon bayrağına (`devUnlockAll`) bağlayın, depolamayı `localStorage`'a taşıyın ve `adventure-path.js`'nin `ProgressManager.hasCelebratedChapter()` metodunu kullanmasını sağlayın.

### P2 — Orta Öncelik

9. **Canvas Font ve DRY Temizliği:** 33 yerdeki `'Fredoka, Nunito, sans-serif'` referansını yüklü olan `'Baloo 2', 'Nunito', sans-serif` ile değiştirin; `task11.js:138-247`'deki kopya `_drawBattery`/`_drawDigitalDisplay` metodlarını `CanvasEngine.drawBatteryUnit`/`drawDigitalPanel` çağrılarına dönüştürün; `tasks-section2.js:695-750`'deki 14 eski aliası temizleyin.
10. **`workshop.js` Modülerleştirme:** 656 satırlık `workshop.js` dosyasını `workshop-presets.js`, `workshop-interpreter.js` ve `workshop-ui.js` şeklinde bölerek `GEMINI.md` Madde 1-2 uyumluluğunu tamamlayın; preset durum mesajlarını Türkçe etiketlerle eşleyin.
