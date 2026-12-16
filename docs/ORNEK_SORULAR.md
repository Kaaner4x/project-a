# Püskül Python Akademi — Örnek Sorular Kataloğu (5–8. Sınıf)

Bu belge, **Püskül Python Akademi** platformunun 1. bölümündeki (`ChapterId: 1`) **10 etkileşimli Python sorusunu** (`Görev 1` – `Görev 10`) öğrenciler ve öğretmenler için özetler. Tüm sorular 5–8. sınıf düzeyine uygun, tamamen **klavyesiz**, **koordinatsız** ve **sade Python 3** söz dizimiyle tasarlanmıştır.

---

## Görev Dağılım Özeti

| Görev | Başlık | Kavram | Görev Tarzı | Etkileşim Şekli | Aşama | Anlam Desteği |
|---|---|---|---|---|---|---|
| **Görev 1** | İlk Yol Ayrımı | `if` · Karşılaştırma | `fill` (Boşluk Tamamla) | Sürükle-bırak / tek dokunuş | 1 | Açık |
| **Görev 2** | İki Yol, Bir Karar | `if / else` | `fill` (Boşluk Tamamla) | Sürükle-bırak / tek dokunuş | 1 | Açık |
| **Görev 3** | Üçlü Yol Ayrımı | `if / elif / else` | `predict` (Tahmin Et) | Dal kartına dokunma | 2 | Açık |
| **Görev 4** | Aynı Yolda Tekrar | `for` Döngüsü | `fill` (Boşluk Tamamla) | Sürükle-bırak / tek dokunuş | 1 | Açık |
| **Görev 5** | Yol Üstü Yıldızlar | `for` + Girinti | `parsons` (Sırala ve Girintile) | Dokunmatik sıralama / girintileme | 1 | Açık |
| **Görev 6** | Bozuk Kavşak | `for` + `if / else` | `debug` (Hata Avı) | Hatalı parçaya dokunup değiştirme | 1 | Açık |
| **Görev 7** | Hangi Kod Doğru? | Kod Karşılaştırma | `compare` (Karşılaştır ve Seç) | `Kod A` / `Kod B` kartına dokunma | 2 | İsteğe bağlı |
| **Görev 8** | Yıldızlı Yol Ayrımı | `for` içinde `if` | `parsons` (Sırala ve Girintile) | Dokunmatik sıralama / girintileme | 1 | İsteğe bağlı |
| **Görev 9** | Kavşak Dedektifi | Transfer Sınavı | `predict` (Tahmin Et) | Dal kartına dokunma | 2 | Kilitli Kapalı |
| **Görev 10** | Büyük Yol Ayrımı Finali | Final Sınavı | `debug` (Hata Avı) | Hatalı parçaya dokunup değiştirme | 1 | Kilitli Kapalı |

---

## Görev 1 — İlk Yol Ayrımı 🧭

- **Başlık:** İlk Yol Ayrımı
- **Kavram:** `if` · Karşılaştırma (`🔀 if · Tamamla`)
- **Görev Tarzı:** `fill` (Boşluk Tamamla)
- **Klavyesiz Etkileşim Şekli:** Öğrenci, seçenek havuzundaki karşılaştırma kartlarından birini sürükle-bırak ile veya tek dokunuşla `if` satırındaki boşluğa yerleştirir ve `▶ Çalıştır` butonuna dokunur.
- **Görsel Yol Ayrımı Senaryosu:**
  - Püskül kavşağın başlangıcındadır (`0` düz adım).
  - İki yol ayrımı vardır: `Sol Yol` ve `Sağ Yol`.
  - Yıldız yoktur; hedef bayrak (`🏁`) **Sol Yol** üzerindedir.
- **Öğrenci Yönergesi (`Instruction`):**
  > Karşılaştırma doğruysa Püskül sol yola sapar! Uygun karşılaştırmayı seçip kodu çalıştır.
- **Python Kodu (Boşluklu):**
  ```python
  if [karşılaştırma]:
      sola_git()
  ```
- **Seçenek Havuzu:**
  - `5 > 2`
  - `2 > 5`
  - `3 == 8`
- **Beklenen Doğru Cevap ve Çıktı:**
  - **Doğru Seçim:** Boşluk 1 (`s1`) → `5 > 2`
  - **Tamamlanan Kod:**
    ```python
    if 5 > 2:
        sola_git()
    ```
  - **Beklenen Çıktı:** `5 > 2` karşılaştırması doğru olduğu için `sola_git()` çalışır ve Püskül **Sol Yol (`🏁`)** ayrımına sapar.

---

## Görev 2 — İki Yol, Bir Karar 🛤️

- **Başlık:** İki Yol, Bir Karar
- **Kavram:** `if / else` (`🔀 if / else · Tamamla`)
- **Görev Tarzı:** `fill` (Boşluk Tamamla)
- **Klavyesiz Etkileşim Şekli:** Öğrenci, seçenek havuzundaki blokları sürükle-bırak veya tek dokunuşla karşılaştırma ve yol boşluklarına yerleştirir ve `▶ Çalıştır` butonuna dokunur.
- **Görsel Yol Ayrımı Senaryosu:**
  - Püskül kavşağın başlangıcındadır (`0` düz adım).
  - İki yol ayrımı vardır: `Sol Yol` ve `Sağ Yol`.
  - Yıldız yoktur; hedef bayrak (`🏁`) **Sağ Yol** üzerindedir.
- **Öğrenci Yönergesi (`Instruction`):**
  > Koşul yanlış olduğunda else yolu çalışır! Boşlukları doldurarak Püskül'ü sağ yoldaki bayrağa yönlendir.
- **Python Kodu (Boşluklu):**
  ```python
  if [karşılaştırma]:
      sola_git()
  else:
      [yol]
  ```
- **Seçenek Havuzu:**
  - `3 > 7`
  - `7 > 3`
  - `saga_git()`
  - `sola_git()`
- **Beklenen Doğru Cevap ve Çıktı:**
  - **Doğru Seçimler:** Boşluk 1 (`s1`) → `3 > 7`, Boşluk 2 (`s2`) → `saga_git()`
  - **Tamamlanan Kod:**
    ```python
    if 3 > 7:
        sola_git()
    else:
        saga_git()
    ```
  - **Beklenen Çıktı:** `3 > 7` koşulu yanlış olduğu için `if` bölümü atlanır ve `else:` bloğundaki `saga_git()` çalışır; Püskül **Sağ Yol (`🏁`)** ayrımına sapar.

---

## Görev 3 — Üçlü Yol Ayrımı 🔮

- **Başlık:** Üçlü Yol Ayrımı
- **Kavram:** `if / elif / else` (`🔮 if / elif / else · Tahmin Et`)
- **Görev Tarzı:** `predict` (Yol Ayrımını Tahmin Et — **2 Aşama**)
- **Klavyesiz Etkileşim Şekli:** Öğrenci Python kodunu okur, görsel yol ayrımı sahnesindeki dal kartlarından (`Sol Yol`, `Düz Yol`, `Sağ Yol`) birine dokunarak tahminini seçer ve `▶ Kontrol Et` butonuna dokunur.
- **Öğrenci Yönergesi (`Instruction`):**
  > Python kodunu oku ve Püskül'ün sapacağı yolu (Sol, Düz veya Sağ) tahmin et!

### Aşama 1
- **Görsel Yol Ayrımı Senaryosu:**
  - Püskül kavşağın başlangıcındadır (`0` düz adım).
  - Üç yol ayrımı vardır: `Sol Yol`, `Düz Yol`, `Sağ Yol`. Yıldız yoktur.
- **Python Kodu:**
  ```python
  if 4 > 9:
      sola_git()
  elif 3 + 2 == 5:
      duz_git()
  else:
      saga_git()
  ```
- **Seçenek Havuzu (Dal Kartları):** `Sol Yol` · `Düz Yol` · `Sağ Yol`
- **Beklenen Doğru Cevap ve Çıktı:**
  - **Doğru Tahmin:** **Düz Yol**
  - **Beklenen Çıktı:** `4 > 9` yanlıştır; bir sonraki `elif 3 + 2 == 5:` koşulu doğru (`5 == 5`) olduğu için `duz_git()` çalışır ve Püskül **Düz Yol**'a devam eder.

### Aşama 2
- **Görsel Yol Ayrımı Senaryosu:**
  - Püskül kavşağın başlangıcındadır (`0` düz adım).
  - Üç yol ayrımı vardır: `Sol Yol`, `Düz Yol`, `Sağ Yol`. Yıldız yoktur.
- **Python Kodu:**
  ```python
  if 6 != 6:
      sola_git()
  elif 8 < 5:
      duz_git()
  else:
      saga_git()
  ```
- **Seçenek Havuzu (Dal Kartları):** `Sol Yol` · `Düz Yol` · `Sağ Yol`
- **Beklenen Doğru Cevap ve Çıktı:**
  - **Doğru Tahmin:** **Sağ Yol**
  - **Beklenen Çıktı:** Hem `6 != 6` hem de `8 < 5` yanlış olduğu için `else:` bloğundaki `saga_git()` çalışır ve Püskül **Sağ Yol**'a sapar.

---

## Görev 4 — Aynı Yolda Tekrar 🔁

- **Başlık:** Aynı Yolda Tekrar
- **Kavram:** `for` Döngüsü (`🔁 for · Tamamla`)
- **Görev Tarzı:** `fill` (Boşluk Tamamla)
- **Klavyesiz Etkileşim Şekli:** Öğrenci, seçenek havuzundaki tekrar sayısı (`range(...)`) ve hareket bloklarını sürükle-bırak veya tek dokunuşla boşluklara yerleştirir ve `▶ Çalıştır` butonuna dokunur.
- **Görsel Yol Ayrımı Senaryosu:**
  - Düz yol uzunluğu `4` adımdır (`4` adım düz yol).
  - Kavşakta yan yol ayrımı yoktur; yıldız yoktur; hedef bayrak (`🏁`) **4. adımın sonunda** yer alır.
- **Öğrenci Yönergesi (`Instruction`):**
  > Tek bir for döngüsüyle Püskül'ü 4 adım düz yolda ilerleterek bayrağa ulaştır!
- **Python Kodu (Boşluklu):**
  ```python
  for i in [tekrar]:
      [hareket]
  ```
- **Seçenek Havuzu:**
  - `range(4)`
  - `range(3)`
  - `range(5)`
  - `duz_git()`
  - `sola_git()`
- **Beklenen Doğru Cevap ve Çıktı:**
  - **Doğru Seçimler:** Boşluk 1 (`s1`) → `range(4)`, Boşluk 2 (`s2`) → `duz_git()`
  - **Tamamlanan Kod:**
    ```python
    for i in range(4):
        duz_git()
    ```
  - **Beklenen Çıktı:** `for` döngüsü `duz_git()` komutunu `4` kez çalıştırır; Püskül **4 adım düz** ilerleyerek bayrağa (`🏁`) ulaşır.

---

## Görev 5 — Yol Üstü Yıldızlar ⭐

- **Başlık:** Yol Üstü Yıldızlar
- **Kavram:** `for` + Girinti (`🧱 for + Girinti · Sırala`)
- **Görev Tarzı:** `parsons` (Satırları Sırala ve Girintile)
- **Klavyesiz Etkileşim Şekli:** Öğrenci, dağınık verilen Python satırlarını dokunmatik `▲` / `▼` (sıra değiştir) ve `◀` / `▶` (girinti azalt/artır) butonlarıyla düzenler ve `▶ Çalıştır` butonuna dokunur.
- **Görsel Yol Ayrımı Senaryosu:**
  - Düz yol uzunluğu `3` adımdır.
  - Yıldız konumları: **1., 2. ve 3. adımların her birinde** birer yıldız bulunur (`3` yıldız).
  - Yol sonunda iki kavşak dalı vardır: `Sol Yol` ve `Sağ Yol`. Hedef bayrak (`🏁`) **Sağ Yol** üzerindedir.
- **Öğrenci Yönergesi (`Instruction`):**
  > Satırları doğru sıraya diz ve girintileri ayarlayarak 3 yıldızı toplayıp sağ yola sap!
- **Seçenek Havuzu (Başlangıç Satırları):**
  - `duz_git()`
  - `saga_git()`
  - `yildiz_topla()`
  - `for i in range(3):`
- **Beklenen Doğru Cevap ve Çıktı:**
  - **Doğru Sıralanmış ve Girintilenmiş Python Kodu:**
    ```python
    for i in range(3):
        duz_git()
        yildiz_topla()
    saga_git()
    ```
  - **Beklenen Çıktı:** Döngü içindeki `duz_git()` ve `yildiz_topla()` satırları `3` kez tekrarlanarak **1., 2. ve 3. adımlardaki 3 yıldızı** toplar. Döngü bittikten sonra girintisiz `saga_git()` çalışır ve Püskül **Sağ Yol (`🏁`)** ayrımına sapar.

---

## Görev 6 — Bozuk Kavşak 🐞

- **Başlık:** Bozuk Kavşak
- **Kavram:** `for` + `if / else` (`🐞 for + if / else · Hata Avı`)
- **Görev Tarzı:** `debug` (Hata Avı)
- **Klavyesiz Etkileşim Şekli:** Öğrenci, kodda önceden hatalı yerleştirilmiş 2 parçaya dokunup seçenek havuzundan doğru parçaları sürükle-bırak veya tek dokunuşla yerlerine koyar ve `▶ Çalıştır` butonuna dokunur.
- **Görsel Yol Ayrımı Senaryosu:**
  - Düz yol uzunluğu `3` adımdır.
  - Yıldız yoktur.
  - Yol sonunda iki kavşak dalı vardır: `Sol Yol` ve `Sağ Yol`. Hedef bayrak (`🏁`) **Sol Yol** üzerindedir.
- **Öğrenci Yönergesi (`Instruction`):**
  > Koddaki 2 hatayı bulup düzelterek Püskül'ü 3 adım ilerletip sol yoldaki bayrağa ulaştır!
- **Başlangıçtaki Hatalı Python Kodu:**
  ```python
  for i in range(2):
      duz_git()
  if 2 > 8:
      sola_git()
  else:
      saga_git()
  ```
- **Seçenek Havuzu:**
  - `range(2)`
  - `range(3)`
  - `range(4)`
  - `2 > 8`
  - `8 > 2`
- **Beklenen Doğru Cevap ve Çıktı:**
  - **Doğru Düzeltmeler:** Boşluk 1 (`s1`) → `range(3)`, Boşluk 2 (`s2`) → `8 > 2`
  - **Düzeltilmiş Python Kodu:**
    ```python
    for i in range(3):
        duz_git()
    if 8 > 2:
        sola_git()
    else:
        saga_git()
    ```
  - **Beklenen Çıktı:** Püskül `3` adım düz yürüyüp kavşağa gelir; `8 > 2` doğru olduğu için `sola_git()` çalışır ve Püskül **Sol Yol (`🏁`)** ayrımına sapar.

---

## Görev 7 — Karşılaştırmalı Kavşak 🧩

- **Başlık:** Karşılaştırmalı Kavşak
- **Kavram:** `for` + `if / else` (`🧩 for + if / else · Tamamla`)
- **Görev Tarzı:** `fill` (Boşluk Tamamla)
- **Klavyesiz Etkileşim Şekli:** Öğrenci, seçenek havuzundan döngü tekrar sayısını ve karşılaştırmayı sürükle-bırak veya tek dokunuşla boşluklara yerleştirir ve `▶ Çalıştır` butonuna dokunur.
- **Görsel Yol Ayrımı Senaryosu:**
  - Düz yol uzunluğu `2` adımdır; yıldız yoktur.
  - Kavşak dalları: `Sol Yol` ve `Sağ Yol`. Hedef bayrak (`🏁`) **2 adım + Sol Yol** üzerindedir.
- **Öğrenci Yönergesi (`Instruction`):**
  > Boşlukları doldurarak Püskül'ü 2 adım ilerlet ve sol yoldaki bayrağa ulaştır!
- **Python Kodu (Boşluklu):**
  ```python
  for i in [tekrar]:
      duz_git()
  if [karşılaştırma]:
      sola_git()
  else:
      saga_git()
  ```
- **Seçenek Havuzu:** `range(2)`, `range(3)`, `7 >= 7`, `4 > 9`, `2 * 3 == 5`
- **Beklenen Doğru Cevap ve Çıktı:**
  - **Doğru Seçimler:** `s1` → `range(2)`, `s2` → `7 >= 7`
  - **Beklenen Çıktı:** Püskül `2` adım kavşağa ilerler, `7 >= 7` doğru olduğu için `sola_git()` ile **Sol Yol (`🏁`)** ayrımına sapar.

---

## Görev 8 — Yıldızlı Yol Ayrımı 🐾

- **Başlık:** Yıldızlı Yol Ayrımı
- **Kavram:** `for` içinde `if` (`🧱 for + if · Sırala`)
- **Görev Tarzı:** `parsons` (Satırları Sırala ve Girintile)
- **Klavyesiz Etkileşim Şekli:** Öğrenci, verilen satırları dokunmatik `▲` / `▼` ve `◀` / `▶` butonlarıyla sıralayıp iç içe girintiler (`for` içinde `if`, `if` içinde `yildiz_topla()`) ve `▶ Çalıştır` butonuna dokunur.
- **Görsel Yol Ayrımı Senaryosu:**
  - Düz yol uzunluğu `3` adımdır.
  - Yıldız konumları: **1. ve 3. adımlarda** yıldız vardır (`2. adımda` yıldız yoktur).
  - Kavşak dalları: `Sol Yol` ve `Sağ Yol`. Hedef bayrak (`🏁`) **3 adım + Sol Yol** üzerindedir.
- **Öğrenci Yönergesi (`Instruction`):**
  > Satırları ve girintileri doğru kurarak yol üstündeki yıldızları toplayıp sol yola sap!
- **Seçenek Havuzu (Başlangıç Satırları):**
  - `yildiz_topla()`
  - `sola_git()`
  - `for i in range(3):`
  - `if yildiz_var():`
  - `duz_git()`
- **Beklenen Doğru Cevap ve Çıktı:**
  - **Doğru Sıralanmış ve Girintilenmiş Python Kodu:**
    ```python
    for i in range(3):
        duz_git()
        if yildiz_var():
            yildiz_topla()
    sola_git()
    ```
  - **Beklenen Çıktı:** Püskül `3` adım ilerlerken her adımda `if yildiz_var():` koşulunu denetler; yalnızca **1. ve 3. adımlardaki 2 yıldızı** toplar, ardından döngü dışındaki `sola_git()` ile **Sol Yol (`🏁`)** ayrımına sapar.

---

## Görev 9 — Kavşak Dedektifi 🧭 *(Transfer Sınavı)*

- **Başlık:** Kavşak Dedektifi
- **Kavram:** Transfer Sınavı (`🧭 Transfer · Tahmin Et` — *Anlam desteği kilitli kapalı*)
- **Görev Tarzı:** `predict` (Yol Ayrımını Tahmin Et — **2 Aşama**)
- **Klavyesiz Etkileşim Şekli:** Anlam ipuçları kapalıyken öğrenci kodu zihninde adım adım izler, yol ayrımı sahnesindeki dal kartlarından (`Sol Yol`, `Düz Yol`, `Sağ Yol`) birine dokunur ve `▶ Kontrol Et` butonuna dokunur.
- **Öğrenci Yönergesi (`Instruction`):**
  > Sınav: Kodu zihninde adım adım çalıştır ve Püskül'ün sapacağı yolu bul!

### Aşama 1
- **Görsel Yol Ayrımı Senaryosu:**
  - Düz yol uzunluğu `2` adımdır; yıldız yoktur.
  - Kavşak dalları: `Sol Yol`, `Düz Yol`, `Sağ Yol`.
- **Python Kodu:**
  ```python
  for i in range(2):
      duz_git()
  if 5 <= 3:
      sola_git()
  elif 4 * 2 == 8:
      duz_git()
  else:
      saga_git()
  ```
- **Seçenek Havuzu (Dal Kartları):** `Sol Yol` · `Düz Yol` · `Sağ Yol`
- **Beklenen Doğru Cevap ve Çıktı:**
  - **Doğru Tahmin:** **Düz Yol** (2 adım sonunda)
  - **Beklenen Çıktı:** Döngü Püskül'ü `2` adım kavşağa yürütür; `5 <= 3` yanlıştır, `4 * 2 == 8` (`8 == 8`) doğru olduğu için `duz_git()` çalışır ve Püskül **Düz Yol**'a gider.

### Aşama 2
- **Görsel Yol Ayrımı Senaryosu:**
  - Düz yol uzunluğu `3` adımdır; yıldız yoktur.
  - Kavşak dalları: `Sol Yol`, `Düz Yol`, `Sağ Yol`.
- **Python Kodu:**
  ```python
  for i in range(3):
      if 9 > 4:
          duz_git()
  if 7 != 7:
      sola_git()
  else:
      saga_git()
  ```
- **Seçenek Havuzu (Dal Kartları):** `Sol Yol` · `Düz Yol` · `Sağ Yol`
- **Beklenen Doğru Cevap ve Çıktı:**
  - **Doğru Tahmin:** **Sağ Yol** (3 adım sonunda)
  - **Beklenen Çıktı:** Döngü içindeki `9 > 4` her `3` turda da doğru olduğu için Püskül `3` adım kavşağa ilerler; `7 != 7` yanlış olduğundan `else:` bloğundaki `saga_git()` çalışır ve Püskül **Sağ Yol**'a sapar.

---

## Görev 10 — Büyük Yol Ayrımı Finali 🏆 *(Transfer Sınavı)*

- **Başlık:** Büyük Yol Ayrımı Finali
- **Kavram:** Final Sınavı (`🏆 Final · Hata Avı` — *Anlam desteği kilitli kapalı*)
- **Görev Tarzı:** `debug` (Hata Avı)
- **Klavyesiz Etkileşim Şekli:** Anlam ipuçları kapalıyken öğrenci bozuk `2` parçaya dokunup seçenek havuzundan doğru blokları sürükle-bırak veya tek dokunuşla yerleştirir ve `▶ Çalıştır` butonuna dokunur.
- **Görsel Yol Ayrımı Senaryosu:**
  - Düz yol uzunluğu `3` adımdır.
  - Yıldız konumları: **1. ve 3. adımlarda** yıldız vardır (`2. adımda` yıldız yoktur).
  - Kavşak dalları: `Sol Yol`, `Düz Yol`, `Sağ Yol`. Hedef bayrak (`🏁`) **3 adım + Sol Yol** üzerindedir.
- **Öğrenci Yönergesi (`Instruction`):**
  > Final: Bozuk koddaki 2 hatayı bulup düzelterek yıldızları topla ve sol yoldaki bayrağa ulaş!
- **Başlangıçtaki Hatalı Python Kodu:**
  ```python
  for i in range(2):
      duz_git()
      if yildiz_var():
          yildiz_topla()
  if 3 >= 9:
      sola_git()
  elif 5 < 2:
      duz_git()
  else:
      saga_git()
  ```
- **Seçenek Havuzu:**
  - `range(2)`
  - `range(3)`
  - `range(4)`
  - `3 >= 9`
  - `9 >= 3`
  - `4 == 9`
- **Beklenen Doğru Cevap ve Çıktı:**
  - **Doğru Düzeltmeler:** Boşluk 1 (`s1`) → `range(3)`, Boşluk 2 (`s2`) → `9 >= 3`
  - **Düzeltilmiş Python Kodu:**
    ```python
    for i in range(3):
        duz_git()
        if yildiz_var():
            yildiz_topla()
    if 9 >= 3:
        sola_git()
    elif 5 < 2:
        duz_git()
    else:
        saga_git()
    ```
  - **Beklenen Çıktı:** Püskül `3` adım yürüyüp **1. ve 3. adımlardaki 2 yıldızı** toplar; kavşakta `9 >= 3` doğru olduğu için `sola_git()` çalışır ve Püskül **Sol Yol (`🏁`)** ayrımına sapar.

---

## Kısıt Uyum Özeti

Bu soru seti, `ORIGINAL_REQUEST.md` ve `GEMINI.md` kurallarına tam uyumlu olarak hazırlanmıştır:

- **Sade Python Söz Dizimi (`if` / `elif` / `else` / `for`):** Tüm görevlerde yalnızca geçerli ve sade Python 3 kontrol yapıları (`if`, `elif`, `else`, `for i in range(N):`) ile temel sayısal karşılaştırmalar (`>`, `<`, `>=`, `<=`, `==`, `!=`) kullanılır.
- **Sıfır `and` / `or` Bağlacı:** Hiçbir kod parçasında, örnekte veya seçenek havuzunda `and` ya da `or` mantıksal bağlacı yer almaz; hem ayrıştırıcı (`PythonAstRunner`) hem doğrulayıcı betik bu bağlaçları reddeder.
- **Sıfır Değişken Ataması (`=`):** Hiçbir soruda tekil `=` veya bileşik atama deyimi kullanılmaz; yalnızca karşılaştırma operatörleri yer alır.
- **Sıfır Koordinat Sistemi:** Tüm görevler sade adım ilerlemesi ve `Sol Yol` / `Düz Yol` / `Sağ Yol` ayrımına dayalı `PathForkEngine` sahnesinde çalışır; eksen veya koordinat noktası kullanılmaz.
- **%100 Klavyesiz Etkileşim:** `fill`, `predict`, `parsons`, `debug` ve `compare` olmak üzere 5 farklı görev tarzının tamamı metin girişi olmadan yalnızca sürükle-bırak ve dokunma/tıklama ile çözülür.

---

## Otomatik Doğrulama ve Test Komutları

Proje kök dizininde (`c:\Users\Emir\Desktop\project-a`) aşağıdaki komutlarla hem bağımsız soru/kısıt doğrulamasını hem de `.NET` derleme ve birim testlerini çalıştırabilirsiniz:

```powershell
# 1. Bağımsız Python soru ve kısıt doğrulama betiği
node tests/verify-python-questions.mjs

# 2. .NET çözümünü Release modunda derleme
dotnet build project-a.sln -c Release

# 3. .NET otomatik birim ve LMS testlerini çalıştırma
dotnet run --project src/ProjectA.Web/ProjectA.Web.csproj -c Release --no-build --no-launch-profile -- --test
```
