# 🎓 Püskül (Ritmik Kodlar) — Müfredat ve Pedagoji Denetim Raporu

**Denetim Kapsamı:** Uygulanan 1. ve 2. Bölümler (22 Görev), Planlanan 3–6. Bölümler (`ogrenim-ciktilari/*`, `arayuz-prototipleri/*`), Serbest Atölye (`/Atolye`) ve Tasarım Dokümanları (`proje_tasarim_dokumani.md`, `mvp-planı.md`)  
**Hedef Kitle:** 7–14 Yaş (İlkokul & Ortaokul)  
**Tarih:** 2026-11-28

---

## 1. Yönetici Özeti ve Pedagojik Olgunluk Skoru

**Püskül / Ritmik Kodlar**, 7–14 yaş grubu çocuklara sözdizimi (syntax) bariyeri olmadan **şekil, renk ve pentatonik müzik** aracılığıyla bilişimsel düşünme kazandırmayı hedefleyen güçlü bir pedagojik vizyona sahiptir. Özellikle **1. Bölüm (Ritim Çayırı, Görev 1–10)** ve **Web Audio API pentatonik ses motoru** (`wwwroot/js/audio-engine.js`) bu vizyonu yüksek bir tutarlılıkla hayata geçirmektedir.

Ancak mevcut uygulamada **planlanan müfredat ile kodlanan ürün arasında ciddi bir sapma** bulunmaktadır:
1. **Bölüm 2 Müfredat Sapması:** `ogrenim-ciktilari/bolum-2.md` belgesinde 10 çeşitli bilişsel/müzikal görev planlanırken, kodlanan 2. Bölüm (`Models/TaskModel.cs` Görev 11–22) tamamen **5-bit ikili sayı sistemine (Binary, LSB, Bitshift)** odaklanan 12 görevden oluşmakta ve müzikal/pentatonik kimlikten kopmaktadır.
2. **Yaş Kademelendirmesi Eksikliği:** Tüm `ogrenim-ciktilari/bolum-1..6.md` belgeleri ve `arayuz-prototipleri/*.html` dosyaları **7–9 Yaş** ve **10–14 Yaş** için çift kademeli (two-tier) tasarlanmasına rağmen, canlı uygulamada yaş katmanı anahtarı yoktur.
3. **Görev 16 ve Görev 22 Tekrarı:** 2. Bölüm Final Sınavı olan Görev 22 (`wwwroot/js/tasks-chapter2/task22.js`), Görev 16 (`task16.js`) ile birebir aynı hedef sayıyı (`target: 7`) ve aynı 5 ampul mekaniğini tekrarlamaktadır.
4. **Serbest Atölye (`/Atolye`) Erişim ve Çalışma Hatası:** Atölye ana menüde (`Views/Shared/_Layout.cshtml`) ve ana sayfada (`Views/Home/Index.cshtml`) hiç linklenmemiştir; ayrıca `wwwroot/js/workshop.js` içindeki `window.atolye` vs `window.workshop` isim uyuşmazlığı blok düzenleme ve döngü kontrollerini işlevsiz bırakmaktadır.

### Pedagojik Olgunluk Skor Kartı

| Değerlendirme Boyutu | Skor (10 üzerinden) | Durum Özeti |
|---|---|---|
| **1. Bölüm Pedagojik Tasarım & Akış** | **8.5 / 10** | Piaget somut işlemler evresine uygun, pozitif pekiştirmeli, ses-görsel eşzamanlı. |
| **2. Bölüm Pedagojik Tasarım & Akış** | **5.5 / 10** | İkili sayı sistemini kademeli öğretiyor ancak 7–9 yaş için aşırı soyut; müzikten kopuk; Görev 16=22 tekrarı var. |
| **Bölüm 3–6 Müfredat & Prototip Kalitesi** | **8.5 / 10** | `ogrenim-ciktilari/bolum-3..6.md` ve 4 HTML prototipi çok nitelikli, ancak ürüne %0 entegre. |
| **Yaş Grubu Uyumu (7–9 vs 10–14)** | **4.5 / 10** | Tasarımda mevcut olan 2 kademeli yapı canlı uygulamada yok; metin/ipucu desteği gizli. |
| **Ses & Görsel Tutarlılık** | **7.0 / 10** | Bölüm 1 ve Atölye'de pentatonik uyum mükemmel; Bölüm 2 mekanik röle/bip seslerine kaymış. |
| **Serbest Atölye (`/Atolye`) Pedagojik Değeri** | **5.0 / 10** | AST yorumlayıcı ve 4 hazır şablon güçlü, ancak keşfedilemiyor ve kritik JS kontrol hatası var. |
| **Genel Pedagojik Olgunluk** | **6.5 / 10** | Güçlü çekirdek fikir ve kaliteli 1. Bölüm; müfredat hizalaması ve Atölye onarımı şart. |

---

## 2. Dokümanlar Arası Müfredat Tutarsızlığı (Kaynak Gerçeklik Analizi)

Depoda üç farklı müfredat şeması bir arada bulunmakta, ancak `README.md` dosyası **0 bayt (boş)** olduğu için hangisinin "tek doğru kaynak" (Single Source of Truth) olduğu belirsizdir:

| Kaynak Dosya | Planlanan Yapı | Toplam Görev | Mevcut Kodla Uyum |
|---|---|---|---|
| `proje_tasarim_dokumani.md` (s. 27–66) | 5 Dünya × 3 Görev (Sıralama, Döngü, Koşul, Fonksiyon, Değişken) | 15 Görev | Düşük (Sadece genel ilkeler ve Atölye blok fikri ortak) |
| `mvp-planı.md` (s. 11–66) | Bölüm 1 (10 Görev) + Serbest Atölye (`/Atolye`) | 10 Görev | Yüksek (Bölüm 1 ve Atölye temelini oluşturuyor) |
| `ogrenim-ciktilari/bolum-1..6.md` | 6 Bölüm × 10 Görev (7–9 ve 10–14 yaş kademeli) | 60 Görev | Bölüm 1: %90 uyumlu · Bölüm 2: %20 uyumlu · Bölüm 3–6: %0 |
| **Canlı Uygulama (`Models/TaskModel.cs`)** | **Bölüm 1 (10 Görev) + Bölüm 2 (12 Binary Görevi)** | **22 Görev** | Bölüm 1 sağlam; Bölüm 2 tamamen binary odaklı yeniden yazılmış |

---

## 3. Uygulanan Bölümler (Bölüm 1 & 2) vs. Planlanan Bölümler (Bölüm 3–6)

### 3.1. Bölüm 1: Ritim Çayırı — Temel Etkileşimler (Görev 1–10)
**Kaynaklar:** `Models/TaskModel.cs` (s. 30–209), `wwwroot/js/tasks-chapter1/task1.js`–`task10.js`, `ogrenim-ciktilari/bolum-1.md`

* **Güçlü Yönler:**
  * **Mükemmel Bilişsel Merdiven:** `OnClick` (Görev 1) → `Decomposition / Parça-Bütün` (Görev 2) → `X-Y Koordinat` (Görev 3) → `Z-Index Katman` (Görev 4) → `Debugging` (Görev 5) → `Loop Iteration` (Görev 6) → `If-Else` (Görev 7) → `Scale Property` (Görev 8) → `Array/FIFO` (Görev 9) → `Senkronize Değişken` (Görev 10).
  * **Çok-Modlu Erişilebilirlik:** Görev 7'de mor/sarı görsel dalga ile kalın/ince işitsel sinyal eşleştirilmiş; Görev 9'da görsel yanıp sönme + pentatonik nota birlikte çalışıyor.
* **Tespit Edilen Sapmalar ve Eksikler:**
  * **Görev 6 (`task6.js` s. 11–85) Pasifleşmesi:** `ogrenim-ciktilari/bolum-1.md` (s. 57–63), `mvp-planı.md` (s. 61) ve `arayuz-prototipleri/arayuz_bolum1_dongu.html` çocuğun `[1x, 2x, 3x]` seçip fırçaya komut vermesini (aktif algoritma kurma) öngörürken, `task6.js` yıldızın rastgele (1–4) tur atmasını izletip çocuğa *tahmin ettirmektedir*. Bu, "döngü komutlama" kazanımını "sayma/tahmin" egzersizine dönüştürmektedir.
  * **Görev 1 (`task1.js` vs `mvp-planı.md`):** 3 kez dokunma ile küçülme ve onay işaretine dönüşme mekaniği eklenmiş; 7–9 yaş için oldukça sezgiseldir, ancak `bolum-1.md`'deki 10–14 yaş `tapCount` olayı gösterimi yoktur.

### 3.2. Bölüm 2: İkili Kod Devresi (Görev 11–22) — Plan vs. Uygulama Analizi
**Kaynaklar:** `Models/TaskModel.cs` (s. 210–438), `wwwroot/js/tasks-chapter2/task11.js`–`task22.js`, `ogrenim-ciktilari/bolum-2.md`, `arayuz-prototipleri/arayuz_bolum2_ikili_sayi.html`, `arayuz-prototipleri/arayuz_bolum2_melodi.html`

* **Kapsam Sapması:** `ogrenim-ciktilari/bolum-2.md` içinde planlanan **Sayaç Artırma (2.2)**, **Eksiltme (2.3)**, **Filtreleme/Sepetleme (2.4)**, **Ksilofon Ampuller / Glissando (2.5 — `arayuz_bolum2_melodi.html`)**, **Işık Örüntüsü ABAB (2.6)**, **Grup Anahtarı Fonksiyonu (2.7)**, **Domino Olay Zinciri (2.8)** ve **Büyük Senfoni (2.10)** görevleri **uygulanmamıştır**. Bunun yerine `bolum-2.md`'nin yalnızca 1. ve 9. görevleri genişletilerek 12 görevlik saf bir **Binary Devre** serisine dönüştürülmüştür.
* **İç Tutarlılık ve Pedagojik Bulgular:**
  * **Güçlü İkili Basamak İskeleti (Görev 11–15):** Tek bit (0/1) → `2^0` → `2^1+2^0` → 3 bit (0–7) → 4 bit (0–15) → 5 bit (0–31) ilerlemesi bilgisayar bilimi açısından çok temiz bir mikro-iskeledir.
  * **Kritik Hata — Görev 16 ve Görev 22 Birebir Aynı:** `task16.js` (s. 18: `target: 7`) ve `task22.js` (s. 18: `target: 7`) aynı 5 ampulü (`16, 8, 4, 2, 1`), aynı hedefi (`7 = 4 + 2 + 1`) ve aynı "yanlışsa sıfırla" davranışını kullanmaktadır. Final sınavı olan Görev 22, en büyük iki basamağı (`16` ve `8`) hiç test etmemektedir.
  * **Aniden Yükselen Soyutluk:** Görev 19 (*LSB / En Düşük Anlamlı Bit*), Görev 20 (*Bitshift `<<` / `>>`*) ve Görev 21 (*Koşullu Bit Kilidi*) kavramları 10–14 yaş için harika olmakla birlikte, 7–9 yaş grubu için erken ve aşırı soyuttur. `arayuz_bolum2_ikili_sayi.html` prototipindeki **7–9 yaş "Benekli Ampuller" (`•`, `••`, `••••`, `••••••••`)** köprüsü canlı koda aktarılmamıştır.

### 3.3. Planlanan Bölüm 3–6 (Henüz Uygulanmayan %67'lik Müfredat)
Depoda Bölüm 3–6 için hem detaylı pedagojik şartnameler (`ogrenim-ciktilari/bolum-3..6.md`, toplam 40 görev) hem de çalışan etkileşimli HTML/JS prototipleri (`arayuz-prototipleri/`) hazır durumdadır:

| Bölüm | Müfredat Dosyası | Hazır Prototip | Temel Bilişimsel Kazanımlar | Ürüne Entegrasyon |
|---|---|---|---|---|
| **3. Bölüm: Geometrik Dans ve Ritmik Döngüler** | `ogrenim-ciktilari/bolum-3.md` (10 görev) | `arayuz_bolum3_mandala.html` (540 satır) | `Repeat N`, dış açı (`360/N`), üçgen/kare/altıgen, sonsuz döngü, geri sayım, **iç içe döngü (Mandala)**, `break` | **%0** (Sadece Atölye şablonlarında kısmi kare/üçgen var) |
| **4. Bölüm: Renklerin Şarkısı ve Akıllı Koşullar** | `ogrenim-ciktilari/bolum-4.md` (10 görev) | `arayuz_bolum4_kapi.html` (497 satır) | `If`, `If-Else`, dinamik renk sensörü, **AND / OR / NOT kapıları**, `Switch-Case`, eşik (`>`, `<`), iç içe koşul | **%0** |
| **5. Bölüm: Ritim Ustası ve Fonksiyonlar** | `ogrenim-ciktilari/bolum-5.md` (10 görev) | `arayuz_bolum5_fonksiyon.html` (414 satır) | Fonksiyon paketleme, yeniden kullanım, **nota/boyut parametresi**, merkezi debugging, kompozisyon, `return`, **callback pedi** | **%0** |
| **6. Bölüm: Sihirli Sayaç ve Değişkenler** | `ogrenim-ciktilari/bolum-6.md` (10 görev) | `arayuz_bolum6_spiral.html` (405 satır) | Değişken tanımlama, `++`/`--`, canlı tempo (`BPM` slider), string, boolean flag, **akümülatör spiral**, `swap`, `clamp`, Capstone | **%0** |

> **Önemli Gözlem:** `arayuz-prototipleri/arayuz_bolum3..6.html` dosyaları, `Views/Chapter/Index.cshtml` ve `Views/Task/Index.cshtml`'den farklı olarak **7–9 Yaş / 10–14 Yaş geçiş anahtarına**, canlı kod/formül önizleme rozetlerine (`if (salter && anahtar)`, `void DansMotifi(nota, boyut)`, `adimBoyu += 4`) ve karanlık tema desteğine sahiptir. Bu prototipler üretim geliştirme için doğrudan yüksek kaliteli referans niteliğindedir.

---

## 4. Yaş Grubu Uyumu (7–9 Yaş vs. 10–14 Yaş)

1. **Tek Kademeli Sunumun Riski:** `mvp-planı.md` (s. 14) MVP aşamasında yaş filtresini bilerek kapsam dışı bırakmıştır. Ancak ürün 2. Bölüme genişlediğinde bu karar pedagojik sürtünme yaratmıştır:
   * **7–9 Yaş (Somut İşlemler Evresi):** 1. Bölüm son derece uygundur. Ancak 2. Bölümde `2^0`, `2^3`, `LSB`, `Bitshift (<<, >>)` ifadeleri ve sıfırlamalı sınav kuralı bilişsel aşırı yüklenme (cognitive overload) yaratır.
   * **10–14 Yaş (Soyut İşlemler Evresi):** 1. Bölümdeki tıklama/sürükleme görevleri altta yatan teknik kavramı (`tapCount`, canlı `(X, Y)`, `z-index`, `[0],[1],[2]` indeks kutuları) göstermediği için fazla basit kalabilir.
2. **Yönerge ve İpucu Görünürlüğü Sorunu (`Views/Task/Index.cshtml`):**
   * `Models/TaskModel.cs` içinde her görev için özenle yazılmış `Description`, `Instruction`, `PedagogicOutcome` ve `Hint` alanları bulunmaktadır.
   * Ancak `Views/Task/Index.cshtml` (s. 55–63) hem `#taskHUD` alanını hem de `.task-controls-bar` yönerge çubuğunu `d-none` ve `aria-hidden="true"` ile tamamen gizlemiştir; `@Model.Hint` ise sayfada **hiç render edilmemektedir**.
   * Metin gizlemek 7 yaş okuma yükünü azaltmak için anlaşılır olsa da, **sesli yönerge (TTS / Web Speech API)** veya isteğe bağlı **"💡 İpucu"** balonu olmadan çocuk özellikle Görev 18–21 gibi soyut görevlerde ne yapacağını anlayamayabilir.
3. **Macera Haritası Bilişsel Bağlam Eksikliği (`Views/Chapter/Index.cshtml`):**
   * Haritadaki her düğüm yalnızca `Görev 1`, `Görev 2` ... `Görev 22` yazmaktadır (s. 100, 157). Görev başlığı (`@task.Title`) ve kazanım rozeti (`@task.ConceptBadge`) görünmediği için ne çocuk ne de öğretmen/veli hangi görevin hangi kavramı öğrettiğini haritadan görememektedir.

---

## 5. Ses ve Görsel Tutarlılık Analizi

### 5.1. İşitsel Tutarlılık (`wwwroot/js/audio-engine.js`)
* **Mükemmel Pentatonik Çekirdek:** `AudioEngine` (C4 Pentatonik: Do–Re–Mi–Sol–La–Do5) harici MP3 olmadan 3 osilatör + düşük geçiren filtre (`BiquadFilter`) ile sıcak bir marimba/celesta tınısı üretmektedir. `playErrorSoft()` (Mi→Re yumuşak kayma) `proje_tasarim_dokumani.md`'deki "cezalandırıcı olmayan ses" ilkesine tam uyumludur.
* **Bölüm 1 vs. Bölüm 2 İşitsel Kopukluk:** Bölüm 1 ve Atölye tamamen pentatonik müzik üzerine kuruluyken, Bölüm 2 görevleri `playRelayClick()` ve `playDigitalBeep()` (s. 298–369) kullanarak **müzikal olmayan** röle/bip seslerine geçmiştir. "Ritmik Kodlar" marka kimliğini korumak için 2. Bölümde yanan her bitin (`1, 2, 4, 8, 16`) kendi pentatonik notasıyla (Do, Re, Mi, Sol, La) akor oluşturması hem marka bütünlüğünü sağlar hem de ikili toplamayı işitsel hafızayla destekler.

### 5.2. Görsel ve Maskot Tutarlılığı
* **Güçlü Maskot Varlıkları:** `wwwroot/img/` altında Püskül'ün 8 farklı SVG ifadesi (`firca.svg`, `firca-yuz.svg`, `firca-fikir.svg`, `firca-goz-kirpma.svg`, `firca-sasirma.svg`, `firca-yorulma.svg`, `firca-ziplama.svg`, `puskul-mascot.svg`) mevcuttur.
* **Eksik Kullanım:** Ana sayfa (`Views/Home/Index.cshtml`), kutlama modalı (`Views/Task/Index.cshtml` s. 276) ve bölüm geçiş modalı (`Views/Chapter/Index.cshtml` s. 182) Püskül'ü sıcak biçimde kullanmaktadır; ancak hata durumlarında `firca-sasirma.svg` veya ipucu durumlarında `firca-fikir.svg` ile şefkatli rehberlik sunan bir "Püskül İpucu Balonu" henüz görev ekranlarına entegre edilmemiştir.

---

## 6. Serbest Atölye (`/Atolye`) Pedagojik Değeri ve Kritik Bulgular

**Kaynaklar:** `Views/Workshop/Index.cshtml`, `wwwroot/js/workshop.js`, `Controllers/WorkshopController.cs`

* **Pedagojik Değer:**
  * Yapılandırmacı (Constructionism — Seymour Papert / Logo Kaplumbağası) yaklaşımıyla çocuğun öğrendiği hareket, dönüş, renk, döngü ve nota kavramlarını açık uçlu olarak sentezlemesini sağlar.
  * 4 hazır şablon (`Kare`, `Üçgen`, `Yıldız`, `Müzik Merdiveni`), adım adım çalışan görsel vurgu (`_highlightBlock`), 1x/2x hız kontrolü ve 1000 adımlık sonsuz döngü koruması (`workshop.js` s. 439) oldukça değerlidir.
* **Kritik Engeller:**
  1. **Çalışma Zamanı Hatası (`window.atolye` vs `window.workshop`):** `Views/Workshop/Index.cshtml` (s. 240) motoru `window.workshop = new WorkshopEngine();` olarak başlatırken, `wwwroot/js/workshop.js` içindeki dinamik blok butonları (s. 295, 311–314, 323, 325) `window.atolye.moveBlockUp(...)`, `window.atolye.removeBlock(...)`, `window.atolye.updateLoopCount(...)` ve `window.atolye.toggleLoopActive(...)` çağrısı yapmaktadır. `window.atolye` tanımsız olduğundan **blok silme, sıralama, döngü tekrar sayısı değiştirme ve döngüden çıkma butonları çalışmamaktadır**.
  2. **Keşfedilemezlik (Navigasyon Kopukluğu):** `Views/Shared/_Layout.cshtml` (s. 34–41) ve `Views/Home/Index.cshtml` üzerinde `/Atolye` bağlantısı yoktur. Kullanıcı ancak Görev 22'yi tamamladığında veya URL'yi elle yazdığında Atölye'ye ulaşabilmektedir.
  3. **Bölüm 3–6 Blok Eksikliği:** Atölye şu an yalnızca hareket, dönüş, renk, sabit döngü ve nota bloklarına sahiptir. İç içe döngü, koşul (`If`), fonksiyon ve değişken blokları henüz yoktur; yapılan projeleri kaydetme veya PNG olarak indirme özelliği bulunmamaktadır.

---

## 7. Öncelikli Pedagojik Aksiyon Planı

1. **P0 — Atölye Onarımı ve Görünürlük:** `wwwroot/js/workshop.js` içindeki tüm `window.atolye` referanslarını `window.workshop` ile hizala (veya alias ekle); `Views/Shared/_Layout.cshtml` üst menüsüne `🧪 Serbest Atölye` bağlantısını ekle.
2. **P0 — Görev 22 Final Sınavı Yeniden Tasarımı:** `wwwroot/js/tasks-chapter2/task22.js` hedefini `7` yerine 5 bitin tamamını anlamlı biçimde sınayan çok aşamalı bir finale (örn. `21 = 16 + 4 + 1` veya 3 rastgele hedeften oluşan ustalık turu) dönüştür.
3. **P1 — İsteğe Bağlı Püskül İpucu ve Sesli Yönerge:** `Views/Task/Index.cshtml` içinde `firca-fikir.svg` ikonuyla açılan, `@Model.Instruction` ve `@Model.Hint` metinlerini hem görsel hem de Web Speech API (`tr-TR`) ile seslendiren bir yardımcı balon ekle.
4. **P1 — Bölüm 2 İşitsel & 7–9 Yaş Uyarlaması:** Bölüm 2 ampullerine pentatonik akor desteği ekle ve `arayuz_bolum2_ikili_sayi.html`'deki **Benekli (7–9 Yaş) / Sayısal (10–14 Yaş)** görünüm anahtarını canlı uygulamaya taşı.
5. **P1 — Görev 6 Aktif Döngüye Dönüşüm:** `task6.js` içinde çocuğun yalnızca pasif tahmin yapması yerine, 2. aşamada kendi tur sayısını (`[1x..4x]`) seçip yıldızı komuta etmesini sağla.
6. **P2 — Müfredat Tekleştirme ve Bölüm 3–6 Entegrasyonu:** `ogrenim-ciktilari/bolum-3..6.md` ve `arayuz-prototipleri/arayuz_bolum3..6.html` temel alınarak 3–6. Bölümleri aşamalı olarak `TaskRepository` ve Macera Haritası'na ekle; her harita düğümüne görev başlığı/kazanım rozeti tooltip'i ekle.
