# 🧩 Scratch 3.0 Blokları Tam Referans Rehberi

Bu doküman, **Scratch 3.0** içerisinde yer alan tüm temel blok kategorilerini, blok şekillerini ve en sık kullanılan eklenti bloklarını (özellikle **Kalem** ve **Müzik** dahil) Türkçe ve İngilizce karşılıklarıyla listeler.

---

## 📌 Blok Şekilleri (Kısa Özet)

| Şekil | Açıklama | Örnek |
|---|---|---|
| **Şapka (Hat)** | Bir kod dizisini başlatan tetikleyici bloktur. | `yeşil bayrağa tıklandığında` |
| **Yığın (Stack)** | Alt alta eklenerek sırayla çalışan komut bloğudur. | `10 adım git` |
| **C-Blok (Kapsayıcı)** | İçine başka bloklar alan döngü veya koşul bloğudur. | `10 defa tekrarla`, `eğer ... ise` |
| **Değer (Reporter)** | Sayı veya metin değeri döndüren oval bloktur. | `x konumu`, `yanıt` |
| **Mantıksal (Boolean)** | `Doğru` / `Yanlış` döndüren altıgen bloktur. | `boşluk tuşuna basıldı mı?` |
| **Bitiş (Cap)** | Altına başka blok eklenemeyen sonlandırıcı bloktur. | `durdur [tümü]`, `bu ikizi sil` |

---

## 1. 🔵 Hareket (Motion) — `#4C97FF`

Kuklaların sahnedeki konumunu, açısını ve hareketini kontrol eden **18 blok** bulunur. *(Sahne/Dekor seçiliyken Hareket blokları görünmez.)*

| # | Türkçe Blok | İngilizce Karşılığı | Tür |
|---|---|---|---|
| 1 | `(10) adım git` | `move (10) steps` | Yığın |
| 2 | `↻ (15) derece dön` | `turn right (15) degrees` | Yığın |
| 3 | `↺ (15) derece dön` | `turn left (15) degrees` | Yığın |
| 4 | `[rastgele konum / fare imleci] konumuna git` | `go to [random position / mouse-pointer]` | Yığın |
| 5 | `x: (0) y: (0) konumuna git` | `go to x: (0) y: (0)` | Yığın |
| 6 | `(1) sn.de [rastgele konum / fare imleci] konumuna git` | `glide (1) secs to [random position / mouse-pointer]` | Yığın |
| 7 | `(1) sn.de x: (0) y: (0) konumuna git` | `glide (1) secs to x: (0) y: (0)` | Yığın |
| 8 | `(90) yönüne yönel` | `point in direction (90)` | Yığın |
| 9 | `[fare imleci] doğrusuna yönel` | `point towards [mouse-pointer]` | Yığın |
| 10 | `x konumunu (10) değiştir` | `change x by (10)` | Yığın |
| 11 | `x konumunu (0) yap` | `set x to (0)` | Yığın |
| 12 | `y konumunu (10) değiştir` | `change y by (10)` | Yığın |
| 13 | `y konumunu (0) yap` | `set y to (0)` | Yığın |
| 14 | `kenara geldiyse sektir` | `if on edge, bounce` | Yığın |
| 15 | `dönüş stilini [sol-sağ / döndürme / tüm yönlere] yap` | `set rotation style [left-right / don't rotate / all around]` | Yığın |
| 16 | `x konumu` | `x position` | Değer |
| 17 | `y konumu` | `y position` | Değer |
| 18 | `yön` | `direction` | Değer |

---

## 2. 🟣 Görünüm (Looks) — `#9966FF`

Kuklaların konuşma balonu, kostüm, dekor, boyut, renk/görsel efekt ve katman sırasını yöneten **20 blok** bulunur.

| # | Türkçe Blok | İngilizce Karşılığı | Tür |
|---|---|---|---|
| 1 | `(2) saniye boyunca [Merhaba!] de` | `say [Hello!] for (2) seconds` | Yığın |
| 2 | `[Merhaba!] de` | `say [Hello!]` | Yığın |
| 3 | `(2) saniye boyunca [Hımm...] diye düşün` | `think [Hmm...] for (2) seconds` | Yığın |
| 4 | `[Hımm...] diye düşün` | `think [Hmm...]` | Yığın |
| 5 | `[kostüm1] kılığına geç` | `switch costume to [costume1]` | Yığın |
| 6 | `sonraki kostüm` | `next costume` | Yığın |
| 7 | `[dekor1] dekoruna geç` | `switch backdrop to [backdrop1]` | Yığın |
| 8 | `sonraki dekor` | `next backdrop` | Yığın |
| 9 | `boyutu (10) birim değiştir` | `change size by (10)` | Yığın |
| 10 | `boyutu % (100) yap` | `set size to (100) %` | Yığın |
| 11 | `[renk / balık gözü / fırıldak / benekleştir / mozaik / parlaklık / hayalet] etkisini (25) değiştir` | `change [color] effect by (25)` | Yığın |
| 12 | `[renk] etkisini (0) yap` | `set [color] effect to (0)` | Yığın |
| 13 | `görsel etkileri temizle` | `clear graphic effects` | Yığın |
| 14 | `göster` | `show` | Yığın |
| 15 | `gizle` | `hide` | Yığın |
| 16 | `[ön / arka] katmana git` | `go to [front / back] layer` | Yığın |
| 17 | `(1) katman [ileri / geri] git` | `go [forward / backward] (1) layers` | Yığın |
| 18 | `kostüm [sayısı / adı]` | `costume [number / name]` | Değer |
| 19 | `dekor [sayısı / adı]` | `backdrop [number / name]` | Değer |
| 20 | `büyüklük` | `size` | Değer |

*(Not: Sahne seçiliyken ek olarak `[dekor1] dekoruna geç ve bekle` bloğu da yer alır.)*

---

## 3. 🩷 Ses (Sound) — `#CF63CF`

Ses dosyalarını çalma, durdurma, perde/pan efektleri ve ses düzeyi ayarları için **9 blok** bulunur.

| # | Türkçe Blok | İngilizce Karşılığı | Tür |
|---|---|---|---|
| 1 | `[Miyav] sesini bitene kadar çal` | `play sound [Meow] until done` | Yığın |
| 2 | `[Miyav] sesini başlat` | `start sound [Meow]` | Yığın |
| 3 | `tüm sesleri durdur` | `stop all sounds` | Yığın |
| 4 | `[ses perdesi / sağ/sol kaydır] etkisini (10) değiştir` | `change [pitch / pan left/right] effect by (10)` | Yığın |
| 5 | `[ses perdesi / sağ/sol kaydır] etkisini (100) yap` | `set [pitch / pan left/right] effect to (100)` | Yığın |
| 6 | `ses etkilerini temizle` | `clear sound effects` | Yığın |
| 7 | `ses düzeyini (-10) değiştir` | `change volume by (-10)` | Yığın |
| 8 | `ses düzeyini % (100) yap` | `set volume to (100) %` | Yığın |
| 9 | `ses düzeyi` | `volume` | Değer |

---

## 4. 🟡 Olaylar (Events) — `#FFBF00`

Program akışını başlatan ve kuklalar arası mesajlaşmayı (haber salma) sağlayan **8 blok** bulunur.

| # | Türkçe Blok | İngilizce Karşılığı | Tür |
|---|---|---|---|
| 1 | `🏴 yeşil bayrağa tıklandığında` | `when green flag clicked` | Şapka |
| 2 | `[boşluk] tuşuna basılınca` | `when [space] key pressed` | Şapka |
| 3 | `bu kuklaya tıklandığında` *(Sahnede: sahneye tıklandığında)* | `when this sprite clicked` | Şapka |
| 4 | `dekor [dekor1] olarak değiştiğinde` | `when backdrop switches to [backdrop1]` | Şapka |
| 5 | `[ses yüksekliği / zamanlayıcı] > (10) olduğunda` | `when [loudness / timer] > (10)` | Şapka |
| 6 | `[haber1] haberini aldığımda` | `when I receive [message1]` | Şapka |
| 7 | `[haber1] haberini sal` | `broadcast [message1]` | Yığın |
| 8 | `[haber1] haberini sal ve bekle` | `broadcast [message1] and wait` | Yığın |

---

## 5. 🟠 Kontrol (Control) — `#FFAB19`

Döngüler, koşullu dallanmalar, bekleme, durdurma ve ikiz (klon) yönetimi için **11 blok** bulunur.

| # | Türkçe Blok | İngilizce Karşılığı | Tür |
|---|---|---|---|
| 1 | `(1) saniye bekle` | `wait (1) seconds` | Yığın |
| 2 | `(10) defa tekrarla` | `repeat (10)` | C-Blok |
| 3 | `sürekli tekrarla` | `forever` | C-Blok (Bitiş) |
| 4 | `eğer < > ise` | `if < > then` | C-Blok |
| 5 | `eğer < > ise ... değilse` | `if < > then ... else` | C-Blok |
| 6 | `< > olana kadar bekle` | `wait until < >` | Yığın |
| 7 | `< > olana kadar tekrarla` | `repeat until < >` | C-Blok |
| 8 | `durdur [tümü / bu diziyi / kukladaki diğer dizileri]` | `stop [all / this script / other scripts in sprite]` | Bitiş / Yığın |
| 9 | `ikiz olarak başladığımda` | `when I start as a clone` | Şapka |
| 10 | `[kendimin / kukla] ikizini yarat` | `create clone of [myself]` | Yığın |
| 11 | `bu ikizi sil` | `delete this clone` | Bitiş |

---

## 6. 🩵 Algılama (Sensing) — `#5CB1D6`

Çarpışma tespiti, renk algılama, klavye/fare durumu, kullanıcı girdisi, zamanlayıcı ve tarih/saat bilgisi için **18 blok** bulunur.

| # | Türkçe Blok | İngilizce Karşılığı | Tür |
|---|---|---|---|
| 1 | `<[fare imleci / kenar / kukla] değiyor mu?>` | `<touching [mouse-pointer / edge / sprite]?>` | Mantıksal |
| 2 | `<[#renk] rengine dokunuyor mu?>` | `<touching color [#color]?>` | Mantıksal |
| 3 | `<[#renk1] rengi [#renk2] rengine değiyor mu?>` | `<color [#c1] is touching [#c2]?>` | Mantıksal |
| 4 | `[fare imleci / kukla] mesafe` | `distance to [mouse-pointer / sprite]` | Değer |
| 5 | `[Adın ne?] diye sor ve bekle` | `ask [What's your name?] and wait` | Yığın |
| 6 | `yanıt` | `answer` | Değer |
| 7 | `<[boşluk] tuşuna basıldı mı?>` | `<key [space] pressed?>` | Mantıksal |
| 8 | `<fareye basıldı mı?>` | `<mouse down?>` | Mantıksal |
| 9 | `farenin x'i` | `mouse x` | Değer |
| 10 | `farenin y'si` | `mouse y` | Değer |
| 11 | `sürükleme modunu [sürüklenebilir / sürüklenemez] yap` | `set drag mode [draggable / not draggable]` | Yığın |
| 12 | `ses yüksekliği` | `loudness` | Değer |
| 13 | `zamanlayıcı` | `timer` | Değer |
| 14 | `zamanlayıcıyı sıfırla` | `reset timer` | Yığın |
| 15 | `[Sahne / Kukla] nın [dekor # / x konumu / ...]` | `[backdrop # / x position] of [Stage / Sprite]` | Değer |
| 16 | `şimdiki [yıl / ay / tarih / haftanın günü / saat / dakika / saniye]` | `current [year / month / date / day of week / hour / minute / second]` | Değer |
| 17 | `2000'den beri günler` | `days since 2000` | Değer |
| 18 | `kullanıcı adı` | `username` | Değer |

---

## 7. 🟢 Operatörler (Operators) — `#59C059`

Aritmetik işlemler, rastgele sayı, karşılaştırmalar, mantık bağlaçları, metin ve matematik fonksiyonları için **18 blok** bulunur.

| # | Türkçe Blok | İngilizce Karşılığı | Tür |
|---|---|---|---|
| 1 | `( ) + ( )` | `( ) + ( )` | Değer |
| 2 | `( ) - ( )` | `( ) - ( )` | Değer |
| 3 | `( ) * ( )` | `( ) * ( )` | Değer |
| 4 | `( ) / ( )` | `( ) / ( )` | Değer |
| 5 | `(1) ile (10) arasında rastgele sayı seç` | `pick random (1) to (10)` | Değer |
| 6 | `<( ) > (50)>` | `<( ) > (50)>` | Mantıksal |
| 7 | `<( ) < (50)>` | `<( ) < (50)>` | Mantıksal |
| 8 | `<( ) = (50)>` | `<( ) = (50)>` | Mantıksal |
| 9 | `<< > ve < >>` | `<< > and < >>` | Mantıksal |
| 10 | `<< > veya < >>` | `<< > or < >>` | Mantıksal |
| 11 | `<değil < >>` | `<not < >>` | Mantıksal |
| 12 | `[elma ] ve [muz] birleştir` | `join [apple ] [banana]` | Değer |
| 13 | `[dünya] nın (1). harfi` | `letter (1) of [apple]` | Değer |
| 14 | `[dünya] nın uzunluğu` | `length of [apple]` | Değer |
| 15 | `<[elma] [a] içeriyor mu?>` | `<[apple] contains [a]?>` | Mantıksal |
| 16 | `( ) mod ( )` | `( ) mod ( )` | Değer |
| 17 | `( ) yuvarla` | `round ( )` | Değer |
| 18 | `( ) nın [mutlak değer / aşağı yuvarla / yukarı yuvarla / karekök / sin / cos / tan / asin / acos / atan / ln / log / e^ / 10^]` | `[abs / floor / ceiling / sqrt / sin / cos / tan / ...] of ( )` | Değer |

---

## 8. 🟧 Değişkenler ve Listeler (Variables & Lists) — `#FF8C1A` / `#FF661A`

### Değişken Blokları (5 blok)

| # | Türkçe Blok | İngilizce Karşılığı | Tür |
|---|---|---|---|
| 1 | `(değişkenim)` | `(my variable)` | Değer |
| 2 | `[değişkenim] i (0) yap` | `set [my variable] to (0)` | Yığın |
| 3 | `[değişkenim] i (1) kadar değiştir` | `change [my variable] by (1)` | Yığın |
| 4 | `[değişkenim] değişkenini göster` | `show variable [my variable]` | Yığın |
| 5 | `[değişkenim] değişkenini gizle` | `hide variable [my variable]` | Yığın |

### Liste Blokları (12 blok — *"Bir Liste Oluştur"* sonrası görünür)

| # | Türkçe Blok | İngilizce Karşılığı | Tür |
|---|---|---|---|
| 1 | `(listem)` | `(my list)` | Değer |
| 2 | `[şey] i [listem] e ekle` | `add [thing] to [my list]` | Yığın |
| 3 | `[listem] in (1). öğesini sil` | `delete (1) of [my list]` | Yığın |
| 4 | `[listem] in her şeyini sil` | `delete all of [my list]` | Yığın |
| 5 | `[şey] i [listem] in (1). sırasına ekle` | `insert [thing] at (1) of [my list]` | Yığın |
| 6 | `[listem] in (1). öğesini [şey] ile değiştir` | `replace item (1) of [my list] with [thing]` | Yığın |
| 7 | `[listem] in (1). öğesi` | `item (1) of [my list]` | Değer |
| 8 | `[listem] içinde [şey] öğe numarası` | `item # of [thing] in [my list]` | Değer |
| 9 | `[listem] in uzunluğu` | `length of [my list]` | Değer |
| 10 | `<[listem] [şey] içeriyor mu?>` | `<[my list] contains [thing]?>` | Mantıksal |
| 11 | `[listem] listesini göster` | `show list [my list]` | Yığın |
| 12 | `[listem] listesini gizle` | `hide list [my list]` | Yığın |

---

## 9. 🟥 Bloklarım (My Blocks) — `#FF6680`

Kendi özel fonksiyonlarını (prosedürlerini) oluşturmak için kullanılır:

| # | Türkçe Blok | İngilizce Karşılığı | Tür |
|---|---|---|---|
| 1 | `tanımla [blok adı] (sayı/metin) <mantıksal>` | `define [block name] (number/text) <boolean>` | Şapka |
| 2 | `[blok adı] ( ) < >` *(çağırma bloğu)* | `[block name] ( ) < >` | Yığın |

- **Parametre seçenekleri:** Sayı veya metin girdisi, Mantıksal girdi, Etiket metni.
- **Performans seçeneği:** *"Ekran yenilemeden çalıştır"* (`Run without screen refresh`) ile çizim/hesaplama döngüleri tek karede anında çalıştırılabilir.

---

## 10. 🔌 Temel Scratch 3.0 Eklenti Blokları (Extensions) — `#0FBD8C`

Scratch'te sol alttaki **Eklenti Ekle** menüsünden açılan, eğitimde en sık kullanılan eklentiler:

### 🎵 Müzik (Music) — 7 blok
- `[Trampet] davulunu (0.25) vuruş çal` (`play drum for beats`)
- `(0.25) vuruş sus` (`rest for beats`)
- `(60) notasını (0.25) vuruş çal` (`play note for beats`)
- `enstrümanı [Piyano] yap` (`set instrument to`)
- `tempoyu (60) yap` (`set tempo to`)
- `tempoyu (20) değiştir` (`change tempo by`)
- `tempo` (`tempo`)

### ✏️ Kalem (Pen) — 9 blok
- `tümünü sil` (`erase all`)
- `damgala` (`stamp`)
- `kalemi bastır` (`pen down`)
- `kalemi kaldır` (`pen up`)
- `kalem rengini [#renk] yap` (`set pen color to`)
- `kalem [renk / doygunluk / parlaklık / saydamlık] değerini (10) artır` (`change pen [color] by`)
- `kalem [renk] değerini (50) yap` (`set pen [color] to`)
- `kalem kalınlığını (1) artır` (`change pen size by`)
- `kalem kalınlığını (1) yap` (`set pen size to`)

### 🗣️ Metinden Sese (Text to Speech) — 3 blok
- `[Merhaba] diye konuş` (`speak`)
- `sesi [alto / tenor / cırtlak / dev / kedi] yap` (`set voice to`)
- `dili [Türkçe] yap` (`set language to`)

### 🌐 Çeviri (Translate) — 2 blok
- `[Merhaba] metnini [İngilizce] diline çevir` (`translate to`)
- `dil` (`language`)

### 📷 Video Algılama (Video Sensing) — 4 blok
- `video hareketi > (10) olduğunda` (`when video motion >`)
- `[kuklada / sahnede] video [hareketi / yönü]` (`video [motion/direction] on`)
- `videoyu [aç / kapat / ters çevir]` (`turn video [on/off/on-flipped]`)
- `video saydamlığını (50) yap` (`set video transparency to`)

### 🤖 Donanım Eklentileri (Özet)
- **Makey Makey:** Fiziksel dokunmatik tuş/devre tetikleyicileri (`... tuşuna basıldığında`, `sırayla ... basıldığında`).
- **micro:bit:** Düğme, eğim, LED matris ekran ve pin algılama blokları.
- **LEGO MINDSTORMS EV3 / SPIKE / BOOST / WeDo 2.0:** Motor hızı, mesafe/renk/eğim sensörü blokları.
- **Go Direct Force & Acceleration:** Kuvvet, eğim ve ivme ölçüm blokları.
