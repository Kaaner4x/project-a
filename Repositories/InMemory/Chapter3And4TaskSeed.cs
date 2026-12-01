using project_a.Models;

namespace project_a.Repositories.InMemory;

/// <summary>
/// Seed definitions for Chapter 3 (For / Loops, Tasks 23-30) and Chapter 4 (If / Conditions, Tasks 31-38).
/// Kept separate from TaskModel.cs to preserve SRP and avoid mega-files.
/// </summary>
public static class Chapter3And4TaskSeed
{
    private static readonly IReadOnlyList<TaskModel> ExtendedTasks =
    [
        // ==========================================
        // 3. BÖLÜM: DÖNGÜ LABİRENTİ (FOR — GÖREV 23-30)
        // ==========================================
        new TaskModel
        {
            Id = 23,
            ChapterId = 3,
            Title = "İlk Tekrar Bloğu",
            Subtitle = "Düz Yolda 5 Adımı Tek Döngüyle Geç",
            Concept = "Basit Döngü (For / Repeat N)",
            ConceptBadge = "Döngü / Tekrarla",
            Icon = "🔁",
            ColorTheme = "#10B981",
            BgGradient = "linear-gradient(135deg, #34d399 0%, #059669 100%)",
            Description = "5 tane İleri Git bloğu dizmek yerine tek bir 'Tekrarla' bloğu kullanarak Püskül'ü bayrağa ulaştır!",
            Instruction = "Tekrarla (5) bloğunu sürükle ve içine İleri Git bloğunu bırak.",
            SoundInfo = "Her adımda ritmik pentatonik nota ve hedef fanfarı.",
            PedagogicOutcome = "Ardışık tekrarlanan komutları döngü bloğu içine alarak blok sayısını azaltmayı kavrar.",
            Hint = "Önce 'Tekrarla' bloğunu kod alanına sürükle, sayısını 5 yap, sonra içine 'İleri Git' bloğunu bırak.",
            PreviousId = 22,
            NextId = 24
        },
        new TaskModel
        {
            Id = 24,
            ChapterId = 3,
            Title = "Yıldız Toplama Hattı",
            Subtitle = "Her Adımda İlerle ve Yıldızı Topla",
            Concept = "Çoklu Komutlu Döngü (For Body)",
            ConceptBadge = "Döngü Gövdesi",
            Icon = "⭐",
            ColorTheme = "#0EA5E9",
            BgGradient = "linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)",
            Description = "Yol boyunca dizili 4 yıldızı döngü içinde iki komutu art arda çalıştırarak topla!",
            Instruction = "Tekrarla (4) içine 'İleri Git' ve 'Yıldızı Topla' bloklarını sürükle.",
            SoundInfo = "Her yıldızda parıltı çanı, bitişte akor.",
            PedagogicOutcome = "Bir döngü gövdesinde birden fazla eylemin sırayla nasıl tekrarlandığını keşfeder.",
            Hint = "Tekrarla (4) bloğunun içine sırayla İleri Git ve Yıldızı Topla bloklarını yerleştir.",
            PreviousId = 23,
            NextId = 25
        },
        new TaskModel
        {
            Id = 25,
            ChapterId = 3,
            Title = "Merdiven Örüntüsü",
            Subtitle = "Sağa ve Yukarı Zikzak Tırmanış",
            Concept = "Örüntü Tekrarı (Pattern Loop)",
            ConceptBadge = "Örüntü / For",
            Icon = "🪜",
            ColorTheme = "#8B5CF6",
            BgGradient = "linear-gradient(135deg, #a78bfa 0%, #6d28d9 100%)",
            Description = "Basamak basamak yükselen merdivende aynı 4 hareketi tekrarlayarak zirveye çık!",
            Instruction = "Tekrarla (3) içine 'İleri Git', 'Sola Dön', 'İleri Git', 'Sağa Dön' örüntüsünü kur.",
            SoundInfo = "Yükselen basamak notaları.",
            PedagogicOutcome = "Tekrarlayan yön ve hareket örüntülerini fark edip tek bir döngüde modeller.",
            Hint = "Bir basamak = İleri Git → Sola Dön → İleri Git → Sağa Dön. Bunu 3 kez tekrarla!",
            PreviousId = 24,
            NextId = 26
        },
        new TaskModel
        {
            Id = 26,
            ChapterId = 3,
            Title = "L-Koridor ve Dönüş",
            Subtitle = "İki Ayrı Döngüyü Art Arda Bağla",
            Concept = "Ardışık Döngüler (Sequential Loops)",
            ConceptBadge = "Ardışık Döngü",
            Icon = "↪️",
            ColorTheme = "#F59E0B",
            BgGradient = "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)",
            Description = "Önce doğuya ilerle, köşede dön ve kuzeye doğru bayrağa ulaş! İki döngüyü sırayla kullan.",
            Instruction = "İlk döngüyle köşeye git, Sola Dön ekle ve ikinci döngüyle bayrağa ulaş.",
            SoundInfo = "Köşe dönüşünde ses efekti, hedefe varışta kutlama.",
            PedagogicOutcome = "Bir problemi alt parçalara bölerek birden fazla döngüyü sırayla birleştirir.",
            Hint = "Tekrarla (4) [İleri Git] → Sola Dön → Tekrarla (3) [İleri Git].",
            PreviousId = 25,
            NextId = 27
        },
        new TaskModel
        {
            Id = 27,
            ChapterId = 3,
            Title = "Kare Turu (İç İçe Döngü)",
            Subtitle = "Döngü İçinde Döngü ile Kare Çiz",
            Concept = "İç İçe Döngü (Nested For Loops)",
            ConceptBadge = "İç İçe Döngü",
            Icon = "🔲",
            ColorTheme = "#EC4899",
            BgGradient = "linear-gradient(135deg, #f472b6 0%, #db2777 100%)",
            Description = "4 kenarlı karenin her köşesindeki yıldızı toplamak için döngü içine döngü yerleştir!",
            Instruction = "Dışta Tekrarla (4), içinde Tekrarla (3) [İleri Git] + Yıldızı Topla + Sağa Dön kur.",
            SoundInfo = "Her kenar dönüşünde ritmik vurgu.",
            PedagogicOutcome = "Dış döngü ile iç döngü arasındaki çarpımsal tekrar ilişkisini (4 × 3) görsel olarak kavrar.",
            Hint = "Dış Tekrarla (4) içine: İç Tekrarla (3) [İleri Git], ardından Yıldızı Topla ve Sağa Dön koy.",
            PreviousId = 26,
            NextId = 28
        },
        new TaskModel
        {
            Id = 28,
            ChapterId = 3,
            Title = "Üç Sütunlu Tarla",
            Subtitle = "İç İçe Döngü ile Satır ve Sütun Tara",
            Concept = "2B Izgara Taraması (Nested Iteration)",
            ConceptBadge = "İç İçe Tarama",
            Icon = "🌾",
            ColorTheme = "#14B8A6",
            BgGradient = "linear-gradient(135deg, #2dd4bf 0%, #0d9488 100%)",
            Description = "2 kenarlı yolda tüm yıldızları en az blokla toplamak için iç içe döngü kur!",
            Instruction = "Dışta Tekrarla (2), içinde Tekrarla (3) [İleri Git, Yıldızı Topla] ve Sağa Dön bloğunu kur.",
            SoundInfo = "Her yıldızda artan tını.",
            PedagogicOutcome = "Tekrarlayan koridorları iç içe döngü kullanarak minimum blokla çözer.",
            Hint = "Dış Tekrarla (2) içine: Tekrarla (3) [İleri Git, Yıldızı Topla] ve altına 1 tane Sağa Dön koy!",
            PreviousId = 27,
            NextId = 29
        },
        new TaskModel
        {
            Id = 29,
            ChapterId = 3,
            Title = "Bayrağa Kadar İlerle",
            Subtitle = "Adım Sayısını Bilmeden Döngü Kur",
            Concept = "Koşullu Döngü (While / Repeat Until Goal)",
            ConceptBadge = "Bayrağa Kadar",
            Icon = "🏁",
            ColorTheme = "#6366F1",
            BgGradient = "linear-gradient(135deg, #818cf8 0%, #4f46e5 100%)",
            Description = "Bayrak her çalıştırmada farklı uzaklıkta belirir! 'Bayrağa Kadar Tekrarla' bloğunu kullan.",
            Instruction = "'Bayrağa Kadar Tekrarla' bloğunu sürükle, içine İleri Git koy ve çalıştır.",
            SoundInfo = "Her adımda yumuşak nabız sesi.",
            PedagogicOutcome = "Tekrar sayısı önceden bilinmeyen durumlarda bitiş koşuluna bağlı döngü (while) kullanır.",
            Hint = "Bayrağa Kadar Tekrarla bloğunun içine yalnızca İleri Git (ve yıldız varsa Yıldızı Topla) koy.",
            PreviousId = 28,
            NextId = 30
        },
        new TaskModel
        {
            Id = 30,
            ChapterId = 3,
            Title = "Döngü Labirenti Finali",
            Subtitle = "Usta Döngü Parkurunu Minimum Blokla Çöz",
            Concept = "Döngü Sentezi (Loop Mastery)",
            ConceptBadge = "3. Bölüm Finali",
            Icon = "🏆",
            ColorTheme = "#F97316",
            BgGradient = "linear-gradient(135deg, #fb923c 0%, #ea580c 100%)",
            Description = "3. Bölümün final parkuru! Tüm yıldızları toplayıp bayrağa ulaşmak için iç içe döngü ustalığını göster.",
            Instruction = "Blok sınırını aşmadan tüm yıldızları topla ve bitiş bayrağına ulaş!",
            SoundInfo = "Zafer akoru ve kutlama efekti.",
            PedagogicOutcome = "Tekrarla ve iç içe döngü bloklarını birleştirerek karmaşık parkurları verimli çözer.",
            Hint = "Her kenarda 3 adım atıp yıldız toplayarak Sağa Dön örüntüsünü 3 kez tekrarla!",
            PreviousId = 29,
            NextId = 31
        },

        // ==========================================
        // 4. BÖLÜM: KARAR KALESİ (IF — GÖREV 31-38)
        // ==========================================
        new TaskModel
        {
            Id = 31,
            ChapterId = 4,
            Title = "Önümde Duvar Varsa Dön",
            Subtitle = "İlk 'Eğer ... İse' Karar Bloğu",
            Concept = "Basit Koşul (If Statement)",
            ConceptBadge = "Eğer / If",
            Icon = "🧱",
            ColorTheme = "#6366F1",
            BgGradient = "linear-gradient(135deg, #818cf8 0%, #4338ca 100%)",
            Description = "Duvar her çalıştırmada farklı yerde çıkabilir! Püskül duvara çarparsa durur; 'Eğer Önümde Duvar Varsa' bloğuyla sağa dön.",
            Instruction = "Bayrağa Kadar Tekrarla içine 'Eğer [Önümde Duvar] ise → Sağa Dön' ve 'İleri Git' kur.",
            SoundInfo = "Koşul doğru olduğunda onay tınısı.",
            PedagogicOutcome = "Sensör verisine göre tek yönlü karar (if) mekanizması kurar.",
            Hint = "Bayrağa Kadar Tekrarla içine: Eğer [Önümde Duvar] ise [Sağa Dön], altına İleri Git ekle.",
            PreviousId = 30,
            NextId = 32
        },
        new TaskModel
        {
            Id = 32,
            ChapterId = 4,
            Title = "Yıldız Avcısı Sensörü",
            Subtitle = "Yalnızca Yıldız Varsa Topla",
            Concept = "Nesne Algılama Koşulu (If Sensor)",
            ConceptBadge = "Sensör / If",
            Icon = "🌟",
            ColorTheme = "#F59E0B",
            BgGradient = "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)",
            Description = "Yıldızların yerleri her denemede değişiyor! Boş karelere basmadan sadece üzerinde yıldız olanları topla.",
            Instruction = "Bayrağa Kadar Tekrarla içinde İleri Git ve 'Eğer [Yıldız Varsa] ise → Yıldızı Topla' kur.",
            SoundInfo = "Yıldız algılandığında kristal çan.",
            PedagogicOutcome = "Dinamik ortamlarda nesne varlığına bağlı koşullu işlem uygular.",
            Hint = "Bayrağa Kadar Tekrarla içine: İleri Git, ardından Eğer [Yıldız Varsa] ise [Yıldızı Topla].",
            PreviousId = 31,
            NextId = 33
        },
        new TaskModel
        {
            Id = 33,
            ChapterId = 4,
            Title = "Sarı Karo Dönüşü",
            Subtitle = "Renk Sensörü ile Yön Değiştir",
            Concept = "Renk Koşulu (Color Trigger If)",
            ConceptBadge = "Renk Sensörü",
            Icon = "🟨",
            ColorTheme = "#EAB308",
            BgGradient = "linear-gradient(135deg, #facc15 0%, #ca8a04 100%)",
            Description = "Sarı işaret karosunun yeri her seferinde değişiyor! Püskül sarı karoya bastığında sağa dönmeli.",
            Instruction = "Bayrağa Kadar Tekrarla içine İleri Git ve 'Eğer [Sarı Karo] ise → Sağa Dön' koy.",
            SoundInfo = "Sarı karoda sıcak marimba tonu.",
            PedagogicOutcome = "Zemin rengini bir sensör girdisi olarak okuyup yön kararını dinamik verir.",
            Hint = "Bayrağa Kadar Tekrarla içine: İleri Git ve Eğer [Sarı Karo] ise [Sağa Dön].",
            PreviousId = 32,
            NextId = 34
        },
        new TaskModel
        {
            Id = 34,
            ChapterId = 4,
            Title = "İki Renkli İşaret Yolu",
            Subtitle = "Sarıda Sağa, Morda Sola Dön",
            Concept = "Çoklu Koşul (Multiple If Checks)",
            ConceptBadge = "Çoklu Eğer",
            Icon = "🎨",
            ColorTheme = "#A855F7",
            BgGradient = "linear-gradient(135deg, #c084fc 0%, #7e22ce 100%)",
            Description = "Bu koridorda hem sarı hem mor dönüş karoları var! Her rengin yönünü ayrı bir 'Eğer' bloğuyla tanımla.",
            Instruction = "Sarı Karo ise Sağa Dön, Mor Karo ise Sola Dön kurallarını döngü içine yerleştir.",
            SoundInfo = "Sarı ve mor karolarda farklı notalar.",
            PedagogicOutcome = "Birden fazla bağımsız koşul bloğunu aynı döngü içinde yönetir.",
            Hint = "Bayrağa Kadar Tekrarla içine: İleri Git, Eğer [Sarı Karo] → Sağa Dön, Eğer [Mor Karo] → Sola Dön.",
            PreviousId = 33,
            NextId = 35
        },
        new TaskModel
        {
            Id = 35,
            ChapterId = 4,
            Title = "Eğer ... Değilse Kavşağı",
            Subtitle = "İki Yollu Karar (If - Else)",
            Concept = "İki Yollu Dallanma (If - Else)",
            ConceptBadge = "Eğer / Değilse",
            Icon = "🔀",
            ColorTheme = "#10B981",
            BgGradient = "linear-gradient(135deg, #34d399 0%, #047857 100%)",
            Description = "Önünde duvar varsa sağa dön, duvar YOKSA ileri git! Tek bir 'Eğer / Değilse' bloğuyla yolu bul.",
            Instruction = "Bayrağa Kadar Tekrarla içine 'Eğer [Önümde Duvar] ise Sağa Dön, DEĞİLSE İleri Git' kur.",
            SoundInfo = "Doğru ve yanlış dalda ayrı ses tınıları.",
            PedagogicOutcome = "Bir koşulun hem doğru hem yanlış olma durumunu tek yapıda (if-else) tasarlar.",
            Hint = "Eğer [Önümde Duvar] → İSE: Sağa Dön, DEĞİLSE: İleri Git. Bunu Bayrağa Kadar Tekrarla içine koy!",
            PreviousId = 34,
            NextId = 36
        },
        new TaskModel
        {
            Id = 36,
            ChapterId = 4,
            Title = "Renk Kavşağı (Mor / Diğer)",
            Subtitle = "Mor Karoda Sola, Değilse İleri",
            Concept = "Renkli If - Else Kararı",
            ConceptBadge = "Renk If-Else",
            Icon = "🟪",
            ColorTheme = "#EC4899",
            BgGradient = "linear-gradient(135deg, #f472b6 0%, #be185d 100%)",
            Description = "Rastgele yerde çıkan mor karo dönüş noktasını gösterir. Mor karodaysan dön, değilse ilerle!",
            Instruction = "Bayrağa Kadar Tekrarla içine: Eğer [Mor Karo] ise Sola Dön + İleri Git, DEĞİLSE İleri Git.",
            SoundInfo = "Mor karoda özel akor vurgusu.",
            PedagogicOutcome = "Koşul dallarında birden fazla eylem çalıştırmayı ve if-else akışını pekiştirir.",
            Hint = "İSE dalına Sola Dön + İleri Git, DEĞİLSE dalına İleri Git yerleştir.",
            PreviousId = 35,
            NextId = 37
        },
        new TaskModel
        {
            Id = 37,
            ChapterId = 4,
            Title = "Akıllı Duvar & Yıldız Robotu",
            Subtitle = "Döngü İçinde Hem Yıldız Hem Duvar Kontrolü",
            Concept = "Döngü + Çoklu Koşul (Loop + If-Else)",
            ConceptBadge = "Döngü + If-Else",
            Icon = "🤖",
            ColorTheme = "#0EA5E9",
            BgGradient = "linear-gradient(135deg, #38bdf8 0%, #0369a1 100%)",
            Description = "Püskül hem önündeki duvarlardan dönmeli hem de yol üzerindeki rastgele yıldızları toplamalı!",
            Instruction = "Yıldız varsa topla; önümde duvar varsa sağa dön, yoksa ileri git kuralını birleştir.",
            SoundInfo = "Yıldız ve dönüş seslerinin ritmik uyumu.",
            PedagogicOutcome = "Tek bir döngü içinde hem sensör toplama (if) hem engel aşma (if-else) algoritması yazar.",
            Hint = "Bayrağa Kadar Tekrarla içine: 1) Eğer [Yıldız Varsa] → Yıldızı Topla, 2) Eğer [Önümde Duvar] → Sağa Dön, DEĞİLSE → İleri Git.",
            PreviousId = 36,
            NextId = 38
        },
        new TaskModel
        {
            Id = 38,
            ChapterId = 4,
            Title = "Karar Kalesi Büyük Finali",
            Subtitle = "Tüm Döngü ve Koşul Bilgisiyle Dinamik Kaleyi Fethet",
            Concept = "Algoritma Ustalığı (For + If Mastery)",
            ConceptBadge = "4. Bölüm Finali",
            Icon = "👑",
            ColorTheme = "#F59E0B",
            BgGradient = "linear-gradient(135deg, #fbbf24 0%, #b45309 100%)",
            Description = "Büyük Final! Sarı karoda sağa, mor karoda sola dön, yıldızları topla ve duvarlara çarpmadan bayrağa ulaş!",
            Instruction = "Dinamik haritada tüm yıldızları toplayıp bayrağa ulaşacak akıllı Püskül algoritmasını kur.",
            SoundInfo = "Büyük final kutlama melodisi.",
            PedagogicOutcome = "Döngüler ve koşullu dallanmaları birleştirerek değişen haritalarda çalışan genel bir algoritma üretir.",
            Hint = "Bayrağa Kadar Tekrarla içine: Yıldız varsa topla, Sarı karoda Sağa Dön, Mor karoda Sola Dön, Duvar varsa Sağa Dön, değilse İleri Git!",
            PreviousId = 37,
            NextId = 0
        }
    ];

    public static IReadOnlyList<TaskModel> GetTasks() => ExtendedTasks;
}
