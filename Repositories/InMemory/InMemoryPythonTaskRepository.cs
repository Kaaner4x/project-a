using project_a.Models;
using project_a.Repositories.Abstractions;

namespace project_a.Repositories.InMemory;

/// <summary>
/// In-memory seed for the 30-task Python Academy:
/// Chapter 1 (1-10): if / elif / else
/// Chapter 2 (11-20): for i in range(...)
/// Chapter 3 (21-30): if + for combined
/// </summary>
public sealed class InMemoryPythonTaskRepository : IPythonTaskRepository
{
    private readonly IReadOnlyList<PythonTaskModel> _tasks;
    private readonly Dictionary<int, PythonTaskModel> _tasksById;

    public InMemoryPythonTaskRepository()
    {
        var list = new List<PythonTaskModel>
        {
            // =====================================================
            // BÖLÜM 1: IF / ELIF / ELSE (GÖREV 1 - 10)
            // =====================================================
            Create(1, 1, "1. Bölüm: Koşullar (if)", "İlk Koşulum (if)", "if Koşulu", "🧱",
                "Önünde duvar varsa Püskül sağa dönsün ve bayrağa yürüsün!",
                "Koşul boşluğuna duvar_var(), komut boşluğuna saga_don() yerleştir."),
            Create(2, 1, "1. Bölüm: Koşullar (if)", "Yıldızı Gör ve Topla", "if + yildiz_var()", "⭐",
                "Püskül bir adım ilerlesin; altında yıldız varsa toplasın ve bayrağa ulaşsın!",
                "if satırına yildiz_var(), içine yildiz_topla() ekle."),
            Create(3, 1, "1. Bölüm: Koşullar (if)", "Sarı Karoda Dönüş", "if + sari_karo()", "🟨",
                "Püskül sarı karoya gelince sağa dönsün ve bayrağa yürüsün!",
                "Anahtar kelimeye if, koşula sari_karo(), komuta saga_don() yerleştir."),
            Create(4, 1, "1. Bölüm: Koşullar (if)", "Mor Karoda Sola Dön", "if + mor_karo()", "🟪",
                "Mor karoya ulaştığında Püskül sola dönüp bayrağa gitmeli!",
                "mor_karo() koşulu doğruysa sola_don() çalışmalı."),
            Create(5, 1, "1. Bölüm: Koşullar (if)", "Eğer / Değilse (if-else)", "if / else", "🔀",
                "Önünde duvar varsa sağa dön, yoksa ileri git!",
                "Duvar varsa saga_don(), else kısmına ileri_git() yerleştir."),
            Create(6, 1, "1. Bölüm: Koşullar (if)", "Yıldız mı, Yol mu?", "if / else + Yıldız", "✨",
                "Altında yıldız varsa topla, yoksa direkt ileri git!",
                "Koşul yildiz_var(), doğruysa yildiz_topla(), else kısmında ileri_git()."),
            Create(7, 1, "1. Bölüm: Koşullar (if)", "İki Renk, İki Yön (elif)", "if / elif", "🚦",
                "Sarı karodaysan sağa, mor karodaysan sola dön!",
                "İlk koşul sari_karo() → saga_don(), elif koşulu mor_karo() → sola_don()."),
            Create(8, 1, "1. Bölüm: Koşullar (if)", "Üçlü Karar (if-elif-else)", "if / elif / else", "🧭",
                "Sarıda sağa dön, morda sola dön, değilse ileri git!",
                "Anahtar kelimeler sırasıyla if, elif ve else olmalı."),
            Create(9, 1, "1. Bölüm: Koşullar (if)", "İki Aşamalı Sensör", "Ardışık if Blokları", "🛡️",
                "Önce yıldız varsa topla, sonra duvar varsa sağa dön!",
                "İlk if yıldızı kontrol eder, ikinci if duvarı kontrol eder."),
            Create(10, 1, "1. Bölüm: Koşullar (if)", "Karar Ustası Finali", "if / elif / else Final", "🏆",
                "Renkli karoları ve yıldızı doğru koşullarla yönetip bayrağa ulaş!",
                "Önce yıldızı topla, sonra sarı/mor karolara göre yön değiştir."),

            // =====================================================
            // BÖLÜM 2: FOR DÖNGÜLERİ (GÖREV 11 - 20)
            // =====================================================
            Create(11, 2, "2. Bölüm: Döngüler (for)", "İlk Döngüm (for)", "for i in range(5)", "🔁",
                "Püskül 5 adım düz yürüyüp bayrağa ulaşsın!",
                "range(5) ve ileri_git() parçalarını boşluklara yerleştir."),
            Create(12, 2, "2. Bölüm: Döngüler (for)", "Yıldız Koridoru", "for + İki Komut", "🌟",
                "4 kez tekrarlayarak her adımda ileri git ve yıldızı topla!",
                "for döngüsünün içine sırasıyla ileri_git() ve yildiz_topla() ekle."),
            Create(13, 2, "2. Bölüm: Döngüler (for)", "Döngü ve Dönüş (L Yolu)", "İki Ardışık for", "↪️",
                "4 adım sağa git, sağa dön, sonra 3 adım aşağı in!",
                "İlk döngü range(4), arada saga_don(), ikinci döngü range(3)."),
            Create(14, 2, "2. Bölüm: Döngüler (for)", "Merdiven Çıkışı", "for ile Desen", "🪜",
                "3 basamaklı merdiveni tek bir for döngüsüyle çık ve yıldızları topla!",
                "Her basamakta: ileri_git(), sola_don(), ileri_git(), yildiz_topla(), saga_don()."),
            Create(15, 2, "2. Bölüm: Döngüler (for)", "Kare Bahçe Turu", "for + 4 Kenar", "🟦",
                "Püskül 4 kenarı dolaşıp köşelerdeki tüm yıldızları toplasın!",
                "range(4) döngüsünde 3 adım ilerle, yildiz_topla() ve saga_don()."),
            Create(16, 2, "2. Bölüm: Döngüler (for)", "İkişer İkişer Yıldız", "for + Adım Deseni", "💫",
                "2 kez tekrarlayarak 2 adım git ve yıldız topla!",
                "Döngü range(2) olmalı; içinde iki ileri_git() ve bir yildiz_topla()."),
            Create(17, 2, "2. Bölüm: Döngüler (for)", "Zikzak Patika", "for + Sağa/Sola", "⚡",
                "Sola ve sağa dönüşlü zikzak yolu for döngüsüyle tamamla!",
                "range(2) içinde ileri_git(), saga_don(), ileri_git(), sola_don()."),
            Create(18, 2, "2. Bölüm: Döngüler (for)", "U Şeklinde Dönüş", "Çoklu for Blokları", "🧲",
                "Sağa 3, aşağı 3, sola 3 adım atarak bayrağa ulaş!",
                "3 kenar için range(3) ve köşelerde saga_don() kullan."),
            Create(19, 2, "2. Bölüm: Döngüler (for)", "İç İçe Döngü (Nested for)", "İç İçe for", "🌀",
                "Dış döngü 2 kenarı, iç döngü her kenardaki 3 adımı yürütsün!",
                "Dış döngü range(2), iç döngü range(3) olmalı."),
            Create(20, 2, "2. Bölüm: Döngüler (for)", "Döngü Şampiyonu Finali", "Nested for Final", "👑",
                "3 kenarlı büyük bahçenin tüm yıldızlarını iç içe for ile topla!",
                "Dış döngü range(3), iç döngü range(3) ile her adımda yıldız topla, köşede saga_don()."),

            // =====================================================
            // BÖLÜM 3: IF + FOR BİRLİKTE (GÖREV 21 - 30)
            // =====================================================
            Create(21, 3, "3. Bölüm: if + for Ustası", "Yolda Yıldız Avı", "for + if yildiz_var()", "🎯",
                "5 adım ilerle; yalnızca yıldız olan karelerde yıldızı topla!",
                "for i in range(5): içinde ileri_git() ve if yildiz_var(): yildiz_topla()."),
            Create(22, 3, "3. Bölüm: if + for Ustası", "Duvar Dedektörü", "for + if duvar_var()", "🧱",
                "8 adım boyunca önün duvar ise sağa dön, sonra ileri git!",
                "for i in range(8): içinde if duvar_var(): saga_don() ardından ileri_git()."),
            Create(23, 3, "3. Bölüm: if + for Ustası", "Sarı İşaret Takibi", "for + if sari_karo()", "🟨",
                "Sarı karoya basınca sağa dönerek 7 adımda bayrağa ulaş!",
                "range(7) döngüsünde ileri_git() ve if sari_karo(): saga_don()."),
            Create(24, 3, "3. Bölüm: if + for Ustası", "Mor İşaret Takibi", "for + if mor_karo()", "🟪",
                "Mor karoya gelince sola dönerek 7 adımda bayrağa ulaş!",
                "range(7) içinde ileri_git() ve if mor_karo(): sola_don()."),
            Create(25, 3, "3. Bölüm: if + for Ustası", "Çift Renkli Labirent", "for + if / elif", "🌈",
                "Sarıda sağa, morda sola dönerek 8 adımda labirenti aş!",
                "for i in range(8): içinde ileri_git(), if sari_karo(): saga_don(), elif mor_karo(): sola_don()."),
            Create(26, 3, "3. Bölüm: if + for Ustası", "Duvar Varsa Dön, Yoksa Yürü", "for + if / else", "🔀",
                "if-else kullanarak duvar görünce dön, boşsa ileri git!",
                "for i in range(11): içinde if duvar_var(): saga_don() else: ileri_git()."),
            Create(27, 3, "3. Bölüm: if + for Ustası", "Yıldızlı Duvar Koridoru", "for + İki if", "⭐",
                "Duvar görünce sağa dön, yıldız görünce topla!",
                "range(9) içinde if duvar_var(): saga_don(), ileri_git(), if yildiz_var(): yildiz_topla()."),
            Create(28, 3, "3. Bölüm: if + for Ustası", "Renkli Yıldız Toplama", "for + Renk + Yıldız", "💎",
                "Sarıda sağa dön, morda sola dön, yıldız varsa topla!",
                "range(8) içinde ileri_git(), yıldız kontrolü ve sarı/mor dönüşleri."),
            Create(29, 3, "3. Bölüm: if + for Ustası", "Akıllı Kale Devriyesi", "for + if-else + Yıldız", "🏰",
                "Duvarlarda sağa dön, boş yolda yürü ve tüm yıldızları topla!",
                "for i in range(13): ile if duvar_var(): saga_don() else: ileri_git() ve yıldız kontrolü."),
            Create(30, 3, "3. Bölüm: if + for Ustası", "Büyük Python Ustası Finali", "if / elif / else + for", "🏆",
                "Tüm Python becerilerini birleştir: renkli karolar, yıldızlar ve döngü ile zafere ulaş!",
                "range(10) içinde ileri_git(), if yildiz_var(): yildiz_topla(), if sari_karo(): saga_don(), elif mor_karo(): sola_don().")
        };

        _tasks = list.AsReadOnly();
        _tasksById = list.ToDictionary(t => t.Id);
    }

    private static PythonTaskModel Create(
        int id, int chapterId, string chapterTitle, string title,
        string concept, string icon, string instruction, string hint)
    {
        return new PythonTaskModel
        {
            Id = id,
            ChapterId = chapterId,
            ChapterTitle = chapterTitle,
            Title = title,
            Concept = concept,
            Icon = icon,
            Instruction = instruction,
            Hint = hint,
            PreviousId = id > 1 ? id - 1 : 0,
            NextId = id < 30 ? id + 1 : 0
        };
    }

    public IReadOnlyList<PythonTaskModel> GetAllTasks() => _tasks;

    public IReadOnlyList<PythonTaskModel> GetTasksByChapter(int chapterId) =>
        _tasks.Where(t => t.ChapterId == chapterId).ToList().AsReadOnly();

    public PythonTaskModel? GetTaskById(int id) =>
        _tasksById.TryGetValue(id, out var task) ? task : null;

    public int GetTotalTaskCount() => _tasks.Count;
}
