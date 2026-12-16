# 🐍 5–8. Sınıflar İçin Sade Python (`if` & `for`) Öğretim ve Görev Fikirleri Kataloğu

> **Araştırma Amacı:** 5, 6, 7 ve 8. sınıf öğrencilerine kodlamayı gerçek bir programlama dili (**Python**) kullanarak öğretip öğretemeyeceğimizi bilimsel ve ölçülebilir biçimde test etmek.
>
> **Temel Tasarım İlkeleri:**
> - **Dil:** Gerçek Python sözdizimi (`if`, `elif`, `else`, `for i in range(...)`), sade Türkçe eylem/durum adlarıyla.
> - **Etkileşim:** **%100 Sürükle-Bırak / Tek Tık (Klavyesiz)** — mobil/tablet/PWA uyumlu, yazım hatası (typo) stresi sıfır.
> - **Pedagoji:** **PRIMM** (*Predict → Run → Investigate → Modify → Make*) + **Öğret → Uygula → Transfer Et** akışı.
> - **Kapsam:** `if / elif / else`, `for`, sade **karşılaştırma soruları** (`5 > 2`, `3 + 2 == 5`, `4 != 4`, `6 >= 6`) ve **koordinat hareketi** (`x_git(2)`, `y_git(1)`). Karmaşık `and`/`or` veya ağır sözdizimi yok.

---

## 1. Öğrenciyi Ezberden Kurtaran 6 Farklı Görev Mekaniği (Tarzı)

Mevcut "boşluk doldur ve çalıştır" modelinin yanına aşağıdaki görev tarzları eklendiğinde, öğrencinin rastgele tıklayarak bölümü geçme ihtimali sıfıra yaklaşır ve **gerçek anlama** ölçülür:

| # | Görev Tarzı | Öğrenci Ne Yapar? | Neyi Ölçer? | Rastgele Çözme İhtimali |
|---|---|---|---|---|
| **1** | **🔮 Kodu Oku ve Tahmin Et (Predict)** | Kısa bir Python kodu verilir; öğrenci kodu çalıştırmadan önce *"Püskül hangi kareye gider?"* veya *"Ekrana kaç yıldız çıkar?"* sorusunu harita/seçenek üzerinden tıklar, sonra kod çalışıp doğrular. | Python sözdizimini **okuyup zihninde çalıştırma (tracing)** becerisi | Çok düşük |
| **2** | **🐞 Hata Avı (Debug)** | Çalışan ama **yanlış sonuç üreten** bir Python kodu verilir. Öğrenci hatalı satıra dokunur ve doğru blokla değiştirir (ör. `range(3)` yerine `range(4)`, `saga_don()` yerine `sola_don()`). | Kodu analiz etme, neden-sonuç ilişkisi kurma, hata ayıklama | Çok düşük |
| **3** | **🧱 Satırları Sırala ve Girintile (Parsons Problem)** | 4–5 Python satırı karışık verilir. Öğrenci hem satırların **sırasını** hem de `if`/`for` içindeki **girintiyi (sağa/sola kaydırma)** sürükleyerek kurar. | Python'da **girinti (indentation)** ve blok kapsamı anlayışı | Çok düşük |
| **4** | **🧩 Eksik Koşulu / Tekrarı Tamamla (Fill-in-the-Blank)** | İskelet Python kodunda kritik koşul (`if [___]:`) veya tekrar sayısı (`range([___])`) boştur; çeldiriciler arasından doğrusu sürüklenir. | Doğru koşulu ve döngü sayısını seçme | Orta (çeldiriciyle azaltılır) |
| **5** | **⚖️ İki Kodu Karşılaştır (A mı, B mi?)** | Aynı hedef için yazılmış **iki farklı Python kodu** yan yana gösterilir (ör. biri 4 satır düz, biri `for` döngülü veya biri hatalı girintili). Öğrenci doğru/daha akıllı kodu seçer ve çalıştırır. | Döngü verimliliği ve kod okuryazarlığı | Düşük |
| **6** | **🎬 Adım Adım Yürüt (Trace / Canlı İzleyici)** | Kod her satırda durur; öğrenci *"Bu satır `True` mu, `False` mu?"* düğmesine basarak programı kendisi ilerletir. | `if / else` dallanmasının çalışma anındaki mantığı | Çok düşük |

---

## 2. Harita Dışında Kullanılabilecek 5 Görsel Sahne Fikri

Aynı `if` ve `for` mantığını yalnızca haritada değil, farklı görsel dünyalarda görmek 5–8. sınıf öğrencisinde **"Bu gerçek bir programlama dili, her yerde çalışır!"** algısını (kavram transferini) güçlendirir:

### Sahne A: 🐾 Püskül Labirent Haritası *(Mevcut + Geliştirilmiş)*
- **Ne olur:** Püskül 6×6 haritada yürür, yıldız toplar, engellerden döner.
- **Python Örneği:**
  ```python
  for i in range(4):
      ileri_git()
      if yildiz_var():
          yildiz_topla()
  ```
- **En uygun olduğu yer:** Uzamsal düşünme, yön bulma, `for` + `if` birleşimi.

### Sahne B: 🏭 Akıllı Ayıklama Bandı (Robot Fabrika)
- **Ne olur:** Hareketli banttan nesneler (kırmızı elma, çürük elma, mavi kutu, büyük/küçük paket) akar. Öğrenci Python `if / elif / else` kuralıyla nesneleri doğru sepete gönderir.
- **Python Örneği:**
  ```python
  for paket in range(5):
      if kirmizi_mi():
          sol_sepete_at()
      else:
          sag_sepete_at()
  ```
- **Pedagojik Gücü:** Yön/sağa-sola dönme karmaşası yoktur; öğrenci doğrudan **`if / else` = gerçek hayatta karar verme** kavramını görür.

### Sahne C: 🎨 Piksel & Desen Çizici (BİLSEM Resim & Genel Yetenek İçin İdeal)
- **Ne olur:** Üstte hedef bir desen şeridi vardır (ör. 🟨🟪🟨🟪🟨🟪 veya 3×3 kare). Öğrenci `for` ve `if` bloklarıyla fırçayı boyayarak aynı deseni üretir.
- **Python Örneği:**
  ```python
  for i in range(4):
      sari_boya()
      ileri_git()
  ```
- **Pedagojik Gücü:** `for` döngüsünün **örüntü (desen) tekrarı** olduğunu tek bakışta kanıtlar.

### Sahne D: 🌦️ Günlük Hayat Akıllı Asistanı (Karar Makinesi)
- **Ne olur:** Ekranda 3 farklı senaryo kartı sırayla gelir (ör. Hava: Yağmurlu / Güneşli / Karlı; Pil: %15 / %80; Sıcaklık: 5°C / 32°C). Öğrencinin kurduğu Python `if / elif / else` kodu her senaryoda doğru tepkiyi (şemsiye aç, şarja tak, mont giy) verirse bölüm geçilir.
- **Python Örneği:**
  ```python
  if yagmurlu_mu():
      semsiye_ac()
  elif gunesli_mi():
      gozluk_tak()
  else:
      ceket_giy()
  ```
- **Pedagojik Gücü:** Tek bir kodun **birden fazla test durumuna (test case)** karşı çalışması gerektiğini öğretir.

### Sahne E: 📟 Mini Python Çıktı Ekranı (Gerçek Konsol)
- **Ne olur:** Sağda sade bir emoji/metin ekranı vardır (ör. Hedef çıktı: `⭐ ⭐ ⭐ ⭐` veya `🎵 👏 🎵 👏`). Öğrenci `for` + `if` ile aynı çıktıyı üreten kodu tamamlar veya verilen kodun çıktısını tahmin eder.
- **Python Örneği:**
  ```python
  for i in range(3):
      yaz("⭐")
  ```
- **Pedagojik Gücü:** Gerçek Python `print()` deneyimine en yakın, en saf programlama sahnesidir.

### Sahne F: 📐 Koordinat Sistemi Sahnesi (`x` ve `y` Ekseni)
- **Ne olur:** 5–8. sınıf Matematik müfredatıyla birebir örtüşen numaralı bir **x–y koordinat düzlemi** (`x` yatay, `y` dikey) vardır. Püskül başlangıç noktasından `(0, 0)` hedef koordinata `(4, 2)` gitmek için eksen komutlarını kullanır.
- **Sade Python Komutları:** `x_git(2)` (x ekseninde 2 birim sağa), `x_git(-1)` (1 birim sola), `y_git(2)` (y ekseninde 2 birim yukarı), `y_git(-1)` (1 birim aşağı).
- **Karşılaştırma + `if` + `for` Örneği:**
  ```python
  if 5 > 2:
      x_git(2)
  else:
      x_git(-2)

  for i in range(3):
      y_git(1)
  ```
- **Görev Fikirleri (Koordinat + Karşılaştırma):**
  - *Tahmin Et:* Yukarıdaki kod çalışınca Püskül hangi `(x, y)` noktasına ulaşır? Öğrenci koordinat düzleminde doğru noktaya tıklar!
  - *Boşluk Tamamla:* Hedef `(3, 2)` noktasında; öğrenci `if [5 > 2]: x_git(3)` ve `for i in range(2): y_git(1)` kurarak hedefe ulaşır.
  - *Hata Avı:* Kod `(2, -2)` noktasına gidiyor ama hedef `(2, 2)`; öğrenci hatalı karşılaştırmayı (`3 > 7` → `7 > 3`) veya `y_git(-1)` → `y_git(1)` satırını düzeltir.
- **Pedagojik Gücü:** Sağa/sola dönme yön karmaşasını tamamen bitirir; öğrencinin hem **Matematik (koordinat + büyüktür/küçüktür)** hem de **Python (`if` + `for`)** becerisini aynı anda ölçer.

---

## 2.5. Karşılaştırma Sorularının (`5 > 2`, `3 + 2 == 5`) Koda Entegrasyonu

Öğrencinin yalnızca görsel sensörlere değil, **kendi zihninde `True / False` sonucunu hesaplayacağı karşılaştırma sorularına** da hâkim olması için:
- **Basit Karşılaştırmalar:** `5 > 2`, `3 < 1`, `4 == 4`, `6 != 6`, `5 >= 5`
- **Mini İşlemli Karşılaştırmalar:** `2 + 3 == 5`, `8 - 3 == 4`, `2 * 3 == 6`
- **Nasıl Kullanılır?**
  - `if [ ___ ]:` boşluğunda öğrenci *"Bu bloğun çalışması mı lazım (`True`), atlanıp `else`'e geçmesi mi lazım (`False`)?"* sorusunu önce kendisi çözer, sonra uygun karşılaştırmayı seçer.
  - *Tahmin Et (Predict)* sorularında öğrenci `if 5 > 2:` satırının `True` olduğunu bilerek Püskül'ün `x_git(2)` yapacağını önceden hesaplar.

---

## 3. Önerilen 10 Bölümlük Bilimsel Müfredat: "Öğret → Uygula → Transfer Et"

Mevcut 10 görevlik araştırma platformuna (`/Katil` + `/Admin/Panel` + Excel kıyaslama) doğrudan oturacak şekilde tasarlanmış **10 bölümlük sarmal akış**:

### Aşama 1: Rehberli `if / else` & Karşılaştırma Öğretimi (Bölüm 1–3)
| Bölüm | Başlık | Sahne | Görev Tarzı | Python Kavramı | Öğrenci Ne Öğrenir / Yapar? |
|---|---|---|---|---|---|
| **1** | **Doğruysa Çalışır** | 📐 Koordinat Sistemi | 🧩 Boşluk Tamamla + Rehber | `if 5 > 2:` | `if` bloğunun içindeki karşılaştırma `True` olunca `x_git(2)` komutunun çalıştığını ve Püskül'ün `(2, 0)` noktasına gittiğini görür. |
| **2** | **İki Seçenek** | 🏭 Ayıklama Bandı | 🧩 Boşluk Tamamla | `if / else` | Karşılaştırma/koşul `False` olunca `else` bloğunun çalıştığını görerek paketleri doğru sepete ayırır. |
| **3** | **Hangi Noktaya Gider?** | 📐 Koordinat Sistemi | 🔮 **Tahmin Et (Predict)** | `if / elif / else` + karşılaştırma | `if 3 > 7: x_git(2)` / `elif 4 + 1 == 5: y_git(3)` kodunu okur, Püskül'ün varacağı `(x, y)` noktasını tıklar. |

### Aşama 2: Rehberli `for` Öğretimi (Bölüm 4–6)
| Bölüm | Başlık | Sahne | Görev Tarzı | Python Kavramı | Öğrenci Ne Öğrenir / Yapar? |
|---|---|---|---|---|---|
| **4** | **Desen Tekrarı** | 🎨 Piksel Çizici | 🧩 Boşluk Tamamla | `for i in range(N):` | 5 kez alt alta yazmak yerine `for i in range(5):` ile hedef renk şeridini tek döngüde boyar. |
| **5** | **Sırayı Kur** | 📟 Mini Çıktı Ekranı | 🧱 **Sırala & Girintile (Parsons)** | `for` + girinti | Karışık 4 satırı doğru sıraya dizer ve hangi satırın `for` içine (girintili), hangisinin dışına yazılacağını belirler. |
| **6** | **Bozuk Koordinat** | 📐 Koordinat Sistemi | 🐞 **Hata Avı (Debug)** | `for` + `x_git / y_git` | Püskül `(4, 0)` yerine `(3, 0)` noktasına gidiyor; öğrenci `range(3)` → `range(4)` veya eksen hatasını bulup düzeltir. |

### Aşama 3: `if + for` Birleşimi (Bölüm 7–8)
| Bölüm | Başlık | Sahne | Görev Tarzı | Python Kavramı | Öğrenci Ne Öğrenir / Yapar? |
|---|---|---|---|---|---|
| **7** | **Akıllı Fabrika** | 🏭 Ayıklama Bandı | 🧩 Boşluk Tamamla | `for` içinde `if / else` | Banttan gelen 6 farklı nesneyi tek bir `for` döngüsü içinde `if / else` ile doğru kutulara ayırır. |
| **8** | **Yıldız Avcısı** | 🐾 Püskül Haritası | 🧱 **Sırala & Girintile (Parsons)** | `for` içinde `if` | `ileri_git()` ve `if yildiz_var(): yildiz_topla()` bloklarını doğru girinti hiyerarşisiyle birleştirir. |

### Aşama 4: Gerçek Öğrenme / Transfer Sınavı — Sıfır İpucu (Bölüm 9–10)
| Bölüm | Başlık | Sahne | Görev Tarzı | Python Kavramı | Neyi Bilimsel Olarak Kanıtlar? |
|---|---|---|---|---|---|
| **9** | **Koordinat Dedektifi** | 📐 Koordinat + 📟 Çıktı | 🔮 **Tahmin Et (2 Ardışık Soru)** | `for` + `if` + karşılaştırma | Hiç ipucu olmadan `for i in range(3): x_git(1); if 6 >= 6: y_git(1)` kodunun hedef koordinatını `(3, 3)` doğru hesaplayabiliyor mu? |
| **10** | **Büyük Hata Avı** | 🐾 Püskül Haritası | 🐞 **Hata Avı (Debug — 2 Hata)** | `for` + `if / elif` + karşılaştırma | Bozuk bir Python `for + if` programındaki 2 mantık/karşılaştırma hatasını kendi başına bulup düzeltebiliyor mu? |

---

## 4. Çocuğu Öğrenmeye İten Mikro-Pedagoji Mekanizmaları

Sadece görev türü değil, **geri bildirim (feedback)** şekli de öğreticiliği belirler:

1. **Satır Satır Canlı Vurgu + `True ✓ / False ✗` Rozeti:** Kod çalışırken her satır aydınlanır, `for` satırında `Tur 1/4`, `if` satırında `True ✓` veya `False ✗` anlık görünür. Çocuk *"Neden bu satır atlandı?"* sorusunun cevabını gözüyle görür.
2. **Anlam Anahtarı (`💬 Anlam`) Kademeli Kapanışı:**
   - Bölüm 1–6: Varsayılan **açık** (öğrenci Python satırının altında sade Türkçe okumasını görür).
   - Bölüm 7–8: İsteğe bağlı (kapalı başlar, isterse açabilir).
   - Bölüm 9–10 (Transfer Sınavı): **Kapalı** — öğrenci artık saf Python kodunu kendi başına okuyup anlayabiliyor mu net şekilde ölçülür.
3. **Çoklu Test Durumu (Anti-Ezber Kalkanı):** Ayıklama bandı veya günlük hayat sahnesinde kod tek bir senaryoda değil, **3 farklı girdiyle** arka arkaya otomatik test edilir. Böylece öğrenci "sadece bu seferlik uydurma" yapamaz; genel kuralı kurmak zorunda kalır.
4. **Hata Mesajı Yerine "Neden Oldu?" İpucu:** *"Yanlış!"* demek yerine *"3. satırdaki koşul `False` olduğu için `saga_don()` çalışmadı"* gibi öğretici çalışma anı (runtime) açıklaması gösterilir.

---

## 5. Bilimsel Araştırma ve Excel Raporlama İçin Ölçülecek Yeni Metrikler

Mevcut `/Admin/Panel` ve Excel dışa aktarım sistemimizle bu yapı birleştiğinde çok güçlü akademik veriler elde edilir:

- **Kavram Bazlı Başarı Oranı:** `if` (Bölüm 1–3) vs `for` (Bölüm 4–6) vs `if + for` (Bölüm 7–8) vs **Transfer Sınavı** (Bölüm 9–10).
- **Beceri Profili (Görev Tarzına Göre):**
  - *Kod Okuma / Tahmin (Predict)* puanı
  - *Hata Ayıklama (Debug)* puanı
  - *Blok / Girinti Yapısı (Parsons)* puanı
  - *Tamamlama (Fill)* puanı
- **Sınıf ve Alan Kıyaslaması:** 5, 6, 7, 8. sınıflar ve BİLSEM alanları (*Genel Yetenek, Resim, Müzik*) arasında hangi görev tarzında anlamlı fark oluştuğu doğrudan Excel tablolarından analiz edilebilir.
- **Öğrenme Transferi Göstergesi:** Bölüm 1–8'i geçen öğrencilerin yüzde kaçı hiç ipucusuz ve `💬 Anlam` kapalı olan **Bölüm 9–10'u ilk 1–2 denemede** geçebiliyor?

---

## 6. Teknik Uygulanabilirlik (Mevcut Projeye Entegrasyon)

Mevcut 4 projeli .NET 10 N-Tier mimarimiz (`Domain → Data → Services → Web`) ve PWA yapımız bozulmadan:
- **Sıfır dış bağımlılık:** Tüm yeni sahneler (Ayıklama Bandı, Piksel Çizici, Günlük Hayat Kartları, Mini Konsol) saf HTML5/SVG + hafif JS modülleriyle (her sahne kendi SRP dosyasında, <200 satır) yazılır — mobilde ve PWA'da **anında açılır**.
- **Tek ortak Python AST Motoru:** `python-ast-runner.js` zaten sahneden bağımsız çalışıyor; her yeni sahne yalnızca kendi küçük `world` adaptörünü (`runAction`, `evaluateSensor`) sağlar (Open/Closed + Dependency Inversion prensibi).
- **Mevcut LMS & Excel Raporu %100 Uyumlu:** 10 görevlik veri tabanı, `/Katil`, `/Admin/Panel` ve 5 sekmeli `.xlsx` dışa aktarımı olduğu gibi çalışmaya devam eder; sadece yeni görev türleri/etiketleri raporlara zenginlik katar.

---

## 7. Sonraki Adım Önerisi

Bu belgedeki fikirlerden hangilerini beğendiğini seçtikten sonra iki yoldan ilerleyebiliriz:
1. **Tam 10 Bölümlük "Öğret → Uygula → Transfer Et" Dönüşümü:** Yukarıdaki 10 bölümün tamamını (4 görev tarzı + 4 görsel sahneyle) projeye uygulamak.
2. **Önce 1 Prototip Sahne + 1 Yeni Görev Tarzı:** Örneğin önce *Ayıklama Bandı* + *Tahmin Et (Predict)* + *Hata Avı (Debug)* mekaniklerini 3 görevde canlı test edip beğendikten sonra 10 bölüme yaymak.
