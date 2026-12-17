# Püskül Python Akademi — 10 Görevlik Seçenekli Kod Okuma Müfredatı

Tüm 10 görev **Seçenek İşaretleme (`predict`)** formatındadır ve her görevde **3 aşama (`1/3`, `2/3`, `3/3`)** bulunur (toplam 30 soru). Görev 1–4 `if` yapısının tüm senaryolarını, Görev 5–10 ise `for` döngülerini **A–F kapılarıyla** adım sayma ve yön bulma üzerinden öğretir.

| # | Başlık | Konu | Aşama |
|---|---|---|---|
| 1 | İlk Karar | `if / else` (doğru, yanlış, ters yön) | 3 |
| 2 | Karşılaştırmalar | `==`, `!=`, `>=`, `<=` | 3 |
| 3 | Üçlü Yol Ayrımı | `if / elif / else` (tüm dallar + öncelik) | 3 |
| 4 | İç İçe Karar | İç içe `if / else` (3 senaryo) | 3 |
| 5 | İlk Döngü ve Kapılar | `for` + Adım 1–3 A–F kapıları | 3 |
| 6 | Döngü ve Karar | `for` + `if / else` (Adım 2: A/B, Adım 3: C/D) | 3 |
| 7 | Döngü ve Ek Adım | `for` + `duz_git()` (Adım 2–4: A–F) | 3 |
| 8 | Üçlü Karar Kapıları | `for` + `if / elif / else` (A–F) | 3 |
| 9 | Kapı Dedektifi | Transfer Sınavı I (`Anlam` kilitli, A–F) | 3 |
| 10 | Büyük Kapı Finali | Transfer Sınavı II (`Anlam` kilitli, A–F) | 3 |

## 1. İlk Karar
```python
if 5 > 2:
    sola_git()
else:
    saga_git()
```

## 2. Karşılaştırmalar
```python
if 3 + 2 == 5:
    sola_git()
else:
    saga_git()
```

## 3. Üçlü Yol Ayrımı
```python
if 4 > 9:
    sola_git()
elif 3 + 2 == 5:
    duz_git()
else:
    saga_git()
```

## 4. İç İçe Karar
```python
if 8 > 3:
    if 4 == 4:
        sola_git()
    else:
        duz_git()
else:
    saga_git()
```

## 5. İlk Döngü ve Kapılar
```python
for i in range(2):
    duz_git()
saga_git()
```

## 6. Döngü ve Karar
```python
for i in range(2):
    duz_git()
if 8 > 3:
    sola_git()
else:
    saga_git()
```

## 7. Döngü ve Ek Adım
```python
for i in range(2):
    duz_git()
duz_git()
if 7 >= 7:
    sola_git()
else:
    saga_git()
```

## 8. Üçlü Karar Kapıları
```python
for i in range(2):
    duz_git()
if 2 * 3 == 5:
    sola_git()
elif 10 - 3 == 7:
    duz_git()
    sola_git()
else:
    saga_git()
```

## 9. Kapı Dedektifi
```python
for i in range(2):
    if 5 > 1:
        duz_git()
if 6 < 6:
    sola_git()
else:
    saga_git()
```

## 10. Büyük Kapı Finali
```python
for i in range(2):
    duz_git()
if 9 >= 3:
    duz_git()
if 5 < 2:
    sola_git()
else:
    saga_git()
```
