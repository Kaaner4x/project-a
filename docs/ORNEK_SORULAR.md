# Püskül Python Akademi — 10 Görevlik Seçenekli Kod Okuma Müfredatı

Tüm 10 görev **Seçenek İşaretleme (`predict`)** formatındadır. Öğrenci sade Python kodunu okuyup zihninde çalıştırır, Püskül'ün gideceği yolu (**Sol Yol / Düz Yol / Sağ Yol**) seçer ve **Kontrol Et** ile sonucu canlı animasyonda görür.

| # | Başlık | Konu | Aşama |
|---|---|---|---|
| 1 | İlk Karar | `if / else` (`>`) | 2 |
| 2 | Eşitlik ve Fark | `==`, `!=` | 2 |
| 3 | Büyük veya Eşit | `>=`, `<=` | 2 |
| 4 | Üçlü Yol Ayrımı | `if / elif / else` | 3 |
| 5 | İlk Döngü ve Kavşak | `for` + `if / else` | 2 |
| 6 | İşlemli Karşılaştırmalar | `for` + `if / elif / else` | 2 |
| 7 | Döngü İçinde Koşul | İç içe `for` + `if` | 2 |
| 8 | Yıldızlı Yol | `for` + `if yildiz_var():` | 2 |
| 9 | Kavşak Dedektifi | Transfer Sınavı I (`Anlam` kilitli) | 3 |
| 10 | Büyük Yol Ayrımı Finali | Transfer Sınavı II (`Anlam` kilitli) | 3 |

## 1. İlk Karar
```python
if 5 > 2:
    sola_git()
else:
    saga_git()
```

## 2. Eşitlik ve Fark
```python
if 3 + 2 == 5:
    sola_git()
else:
    saga_git()
```

## 3. Büyük veya Eşit
```python
if 7 >= 7:
    sola_git()
else:
    saga_git()
```

## 4. Üçlü Yol Ayrımı
```python
if 4 > 9:
    sola_git()
elif 3 + 2 == 5:
    duz_git()
else:
    saga_git()
```

## 5. İlk Döngü ve Kavşak
```python
for i in range(2):
    duz_git()
if 8 > 3:
    sola_git()
else:
    saga_git()
```

## 6. İşlemli Karşılaştırmalar
```python
for i in range(2):
    duz_git()
if 2 * 3 == 5:
    sola_git()
elif 10 - 3 == 7:
    duz_git()
else:
    saga_git()
```

## 7. Döngü İçinde Koşul
```python
for i in range(2):
    if 5 > 1:
        duz_git()
if 6 < 6:
    sola_git()
else:
    saga_git()
```

## 8. Yıldızlı Yol
```python
for i in range(3):
    duz_git()
    if yildiz_var():
        yildiz_topla()
if 9 >= 3:
    sola_git()
else:
    saga_git()
```

## 9. Kavşak Dedektifi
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

## 10. Büyük Yol Ayrımı Finali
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
