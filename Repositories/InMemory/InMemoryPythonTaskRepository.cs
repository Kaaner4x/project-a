using project_a.Models;
using project_a.Repositories.Abstractions;

namespace project_a.Repositories.InMemory;

/// <summary>
/// In-memory seed for the 50-task spiral-scaffolded Python Academy:
/// Chapter 1 (1-15): if / elif / else
/// Chapter 2 (16-30): for i in range(...)
/// Chapter 3 (31-50): if + for combined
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
            // BÖLÜM 1: IF / ELIF / ELSE (GÖREV 1 - 15)
            // =====================================================
            Create(1, 1, "1. Bölüm: Koşullar (if)", "İlk Koşulum: Duvar", "if duvar_var()", "🧱",
                "Önünde duvar varsa Püskül sağa dönüp bayrağa yürüsün!",
                "Koşul boşluğuna duvar_var() yerleştir."),
            Create(2, 1, "1. Bölüm: Koşullar (if)", "Duvar Pekiştirme: Sola Dön", "if duvar_var() + sola_don()", "🧱",
                "Bu kez duvarı görünce sola dönüp yukarıdaki bayrağa ulaş!",
                "duvar_var() doğruysa sola_don() çalışmalı."),
            Create(3, 1, "1. Bölüm: Koşullar (if)", "İlk Yıldız Sensörü", "if yildiz_var()", "⭐",
                "İleri git; altında yıldız varsa topla ve bayrağa ulaş!",
                "Koşul yildiz_var(), komut yildiz_topla()."),
            Create(4, 1, "1. Bölüm: Koşullar (if)", "İki Adımda Yıldız", "if yildiz_var() Pekiştirme", "🌟",
                "İki adım ilerlerken yıldızlı karede durup yıldızı topla!",
                "Her iki if satırında da yildiz_var() ve yildiz_topla() kullan."),
            Create(5, 1, "1. Bölüm: Koşullar (if)", "Sarı Karoda Sağa Dön", "if sari_karo()", "🟨",
                "Sarı karoya basınca sağa dönüp bayrağa git!",
                "Anahtar kelime if, koşul sari_karo(), komut saga_don()."),
            Create(6, 1, "1. Bölüm: Koşullar (if)", "Sarı Karo ve Yıldız", "if sari_karo() + Yıldız", "✨",
                "Sarı karodaki yıldızı topla, sonra sağa dönüp bayrağa ulaş!",
                "Önce yildiz_var() ile topla, sonra sari_karo() ile sağa dön."),
            Create(7, 1, "1. Bölüm: Koşullar (if)", "Mor Karoda Sola Dön", "if mor_karo()", "🟪",
                "Mor karoya gelince sola dönüp bayrağa yürü!",
                "if mor_karo(): altında sola_don() olmalı."),
            Create(8, 1, "1. Bölüm: Koşullar (if)", "Mor Karo ve Yıldız", "if mor_karo() + Yıldız", "💎",
                "Mor karodaki yıldızı topla, ardından sola dönüp bayrağa çık!",
                "Önce yildiz_topla(), sonra mor_karo() ile sola_don()."),
            Create(9, 1, "1. Bölüm: Koşullar (if)", "Eğer / Değilse (if-else)", "if / else", "🔀",
                "Önünde duvar varsa sağa dön, değilse ileri git!",
                "duvar_var() doğruysa saga_don(), else kısmında ileri_git()."),
            Create(10, 1, "1. Bölüm: Koşullar (if)", "Yıldız mı, Dönüş mü?", "if / else Pekiştirme", "🎯",
                "Altında yıldız varsa topla, değilse sağa dön!",
                "yildiz_var() → yildiz_topla(), else → saga_don()."),
            Create(11, 1, "1. Bölüm: Koşullar (if)", "İki Renk, İki Yön (elif)", "if / elif", "🚦",
                "Sarı karoda sağa, mor karoda sola dön!",
                "if sari_karo(): saga_don(), elif mor_karo(): sola_don()."),
            Create(12, 1, "1. Bölüm: Koşullar (if)", "Renkli Dönüş Pekiştirme", "if / elif Pekiştirme", "🌈",
                "Önce mor karoyu, sonra sarı karoyu elif ile kontrol et!",
                "if mor_karo(): sola_don(), elif sari_karo(): saga_don()."),
            Create(13, 1, "1. Bölüm: Koşullar (if)", "Üçlü Karar (if-elif-else)", "if / elif / else", "🧭",
                "Sarıda sağa, morda sola dön; ikisi de değilse ileri git!",
                "Anahtar kelimeler sırasıyla if, elif ve else olmalı."),
            Create(14, 1, "1. Bölüm: Koşullar (if)", "Çift Sensörlü Köşe", "Ardışık if Blokları", "🛡️",
                "Yıldız varsa topla, ardından duvar varsa sağa dön!",
                "İlk if yıldızı, ikinci if duvarı kontrol eder."),
            Create(15, 1, "1. Bölüm: Koşullar (if)", "1. Bölüm Finali: Karar Ustası", "if / elif / else Final", "🏆",
                "Yıldız, sarı ve mor karoları birleştirerek bayrağa ulaş!",
                "Yıldızı topla, sarı karoda sağa, mor karoda sola dön."),

            // =====================================================
            // BÖLÜM 2: FOR DÖNGÜLERİ (GÖREV 16 - 30)
            // =====================================================
            Create(16, 2, "2. Bölüm: Döngüler (for)", "İlk Döngüm: 4 Adım", "for i in range(4)", "🔁",
                "Püskül 4 adım düz yürüyüp bayrağa ulaşsın!",
                "range(4) parçasını boşluğa yerleştir."),
            Create(17, 2, "2. Bölüm: Döngüler (for)", "Uzun Koridor: 5 Adım", "for i in range(5)", "➡️",
                "5 adım düz yürüyerek koridorun sonundaki bayrağa git!",
                "range(5) ve ileri_git() parçalarını yerleştir."),
            Create(18, 2, "2. Bölüm: Döngüler (for)", "Yıldız Toplama Döngüsü", "for + yildiz_topla()", "⭐",
                "3 kez tekrarlayarak her adımda ileri git ve yıldız topla!",
                "range(3) içinde ileri_git() ve yildiz_topla() kullan."),
            Create(19, 2, "2. Bölüm: Döngüler (for)", "4 Yıldızlı Koridor", "for + Yıldız Pekiştirme", "🌟",
                "4 yıldızın tamamını tek bir for döngüsüyle topla!",
                "range(4) içinde önce ileri_git(), sonra yildiz_topla()."),
            Create(20, 2, "2. Bölüm: Döngüler (for)", "İkişer Adım Yıldız", "for + 2 Adım Deseni", "💫",
                "2 kez tekrarlayarak 2 adım yürü ve yıldız topla!",
                "range(2) içinde iki ileri_git() ve bir yildiz_topla()."),
            Create(21, 2, "2. Bölüm: Döngüler (for)", "Ritmik İkili Adım", "for Desen Pekiştirme", "🎵",
                "Önce 1 adım at, sonra 2 kez (2 adım + yıldız) tekrarla!",
                "Döngüde range(2), iki ileri_git() ve yildiz_topla() kullan."),
            Create(22, 2, "2. Bölüm: Döngüler (for)", "L Yolu: Sağa Dönüş", "İki Ardışık for", "↪️",
                "4 adım sağa git, sağa dön, sonra 3 adım aşağı in!",
                "İlk döngü range(4), arada saga_don(), ikinci döngü range(3)."),
            Create(23, 2, "2. Bölüm: Döngüler (for)", "Ters L Yolu: Sola Dönüş", "İki for Pekiştirme", "↩️",
                "3 adım sağa git, sola dön, sonra 3 adım yukarı çık!",
                "İlk döngü range(3), arada sola_don(), ikinci döngü range(3)."),
            Create(24, 2, "2. Bölüm: Döngüler (for)", "2 Basamaklı Merdiven", "for ile Merdiven", "🪜",
                "2 basamaklı merdiveni for döngüsüyle tırman!",
                "range(2) içinde ileri_git(), sola_don(), ileri_git(), saga_don()."),
            Create(25, 2, "2. Bölüm: Döngüler (for)", "3 Basamaklı Yıldızlı Merdiven", "Merdiven Pekiştirme", "✨",
                "3 basamak tırmanırken her basamaktaki yıldızı topla!",
                "range(3) içinde sola_don(), yildiz_topla() ve saga_don() kullan."),
            Create(26, 2, "2. Bölüm: Döngüler (for)", "Zikzak Patika", "for + Sağa/Sola", "⚡",
                "Sağa ve sola dönen zikzak patikayı 2 turla tamamla!",
                "range(2) içinde ileri_git(), saga_don(), ileri_git(), sola_don()."),
            Create(27, 2, "2. Bölüm: Döngüler (for)", "U Şeklinde Bahçe", "3 Kenarlı for", "🧲",
                "3 kenarı dolaşıp köşelerdeki yıldızları topla!",
                "range(3) içinde 3 kez ileri_git(), yildiz_topla() ve saga_don()."),
            Create(28, 2, "2. Bölüm: Döngüler (for)", "Kare Bahçe Turu", "4 Kenarlı for", "🟦",
                "4 kenarı dolaşarak tüm köşe yıldızlarını topla!",
                "for i in range(4): ile 3 adım yürü, topla ve sağa dön."),
            Create(29, 2, "2. Bölüm: Döngüler (for)", "İlk İç İçe Döngü (Nested for)", "İç İçe for", "🌀",
                "Dış döngü 2 kenarı, iç döngü her kenardaki 3 adımı yürütsün!",
                "Dış döngü range(2), iç döngü range(3) olmalı."),
            Create(30, 2, "2. Bölüm: Döngüler (for)", "2. Bölüm Finali: Döngü Ustası", "Nested for Final", "👑",
                "3 kenarlı büyük bahçenin 9 yıldızını iç içe for ile topla!",
                "Dış döngü range(3), iç döngü range(3), köşede saga_don()."),

            // =====================================================
            // BÖLÜM 3: IF + FOR BİRLİKTE (GÖREV 31 - 50)
            // =====================================================
            Create(31, 3, "3. Bölüm: if + for Ustası", "İlk Yıldız Avı", "for + if yildiz_var()", "🎯",
                "4 adım yürü; yalnızca yıldız olan karelerde topla!",
                "range(4) içinde ileri_git() ve if yildiz_var(): yildiz_topla()."),
            Create(32, 3, "3. Bölüm: if + for Ustası", "Uzun Yıldız Avı", "for + Yıldız Pekiştirme", "🌟",
                "5 adım boyunca yıldızları kaçırmadan topla ve bayrağa ulaş!",
                "range(5) içinde yildiz_var() ve yildiz_topla() kullan."),
            Create(33, 3, "3. Bölüm: if + for Ustası", "İlk Duvar Dedektörü", "for + if duvar_var()", "🧱",
                "5 adımda duvar görünce sağa dönerek bayrağa ulaş!",
                "range(5) içinde if duvar_var(): saga_don(), sonra ileri_git()."),
            Create(34, 3, "3. Bölüm: if + for Ustası", "Uzun Duvar Koridoru", "for + Duvar Pekiştirme", "🛡️",
                "7 adım boyunca duvar sensörüyle sağa dönüp bayrağa in!",
                "range(7) içinde duvar_var() → saga_don() ve ileri_git()."),
            Create(35, 3, "3. Bölüm: if + for Ustası", "Sarı İşaret Takibi", "for + if sari_karo()", "🟨",
                "Sarı karoda sağa dönerek 6 adımda bayrağa ulaş!",
                "range(6) içinde ileri_git() ve if sari_karo(): saga_don()."),
            Create(36, 3, "3. Bölüm: if + for Ustası", "İki Sarı Köşe", "for + Sarı Pekiştirme", "💛",
                "İki sarı karoda da sağa dönerek 9 adımda U yolunu bitir!",
                "range(9) içinde ileri_git() ve if sari_karo(): saga_don()."),
            Create(37, 3, "3. Bölüm: if + for Ustası", "Mor İşaret Takibi", "for + if mor_karo()", "🟪",
                "Mor karoya gelince sola dönerek 6 adımda bayrağa çık!",
                "range(6) içinde ileri_git() ve if mor_karo(): sola_don()."),
            Create(38, 3, "3. Bölüm: if + for Ustası", "İki Mor Köşe", "for + Mor Pekiştirme", "💜",
                "İki mor karoda da sola dönerek 9 adımda bayrağa ulaş!",
                "range(9) içinde ileri_git() ve if mor_karo(): sola_don()."),
            Create(39, 3, "3. Bölüm: if + for Ustası", "Sarı ve Mor Birlikte", "for + if / elif", "🚦",
                "Sarıda sağa, morda sola dönerek 6 adımda yolu aş!",
                "range(6) içinde if sari_karo(): saga_don(), elif mor_karo(): sola_don()."),
            Create(40, 3, "3. Bölüm: if + for Ustası", "Çift Renkli Labirent", "for + if/elif Pekiştirme", "🌈",
                "7 adımda sarı ve mor karoları takip edip bayrağa ulaş!",
                "range(7), sari_karo(), elif ve mor_karo() parçalarını yerleştir."),
            Create(41, 3, "3. Bölüm: if + for Ustası", "Duvar Varsa Dön, Yoksa Yürü", "for + if / else", "🔀",
                "if-else kullanarak duvar görünce dön, boşsa ileri git!",
                "range(8) içinde if duvar_var(): saga_don() else: ileri_git()."),
            Create(42, 3, "3. Bölüm: if + for Ustası", "İki Köşeli if-else Koridoru", "for + if/else Pekiştirme", "🧭",
                "12 turda iki duvar köşesini if-else ile otomatik dön!",
                "range(12), duvar_var(), saga_don() ve else kullan."),
            Create(43, 3, "3. Bölüm: if + for Ustası", "Yıldızlı Duvar Yolu", "for + İki if", "⭐",
                "Duvar görünce sağa dön, yıldız görünce topla!",
                "range(6) içinde duvar_var() → saga_don(), ileri_git(), yildiz_var() → yildiz_topla()."),
            Create(44, 3, "3. Bölüm: if + for Ustası", "Uzun Yıldızlı Duvar Koridoru", "for + İki if Pekiştirme", "🌠",
                "7 adımda duvarı dön ve yoldaki 3 yıldızı topla!",
                "range(7) içinde duvar_var(), yildiz_var() ve yildiz_topla()."),
            Create(45, 3, "3. Bölüm: if + for Ustası", "Sarı Karoda Yıldız Avı", "for + Renk + Yıldız", "💛",
                "6 adımda yıldızları topla ve sarı karoda sağa dön!",
                "range(6) içinde yildiz_var() → topla, sari_karo() → sağa dön."),
            Create(46, 3, "3. Bölüm: if + for Ustası", "Renkli Yıldız Labirenti", "for + İki Renk + Yıldız", "💎",
                "7 adımda hem yıldızları topla hem sarı/mor dönüşleri yap!",
                "range(7) içinde yildiz_var(), sari_karo(), mor_karo() ve sola_don()."),
            Create(47, 3, "3. Bölüm: if + for Ustası", "Kale Devriyesi Başlangıç", "for + if-else + Yıldız", "🏰",
                "8 turda if-else ile duvarı dön ve yıldızları topla!",
                "range(8) içinde duvar_var() → saga_don() else ileri_git(), sonra yildiz_var()."),
            Create(48, 3, "3. Bölüm: if + for Ustası", "Akıllı Kale Devriyesi", "Kale Devriyesi Pekiştirme", "⚔️",
                "12 turda iki köşeli kaleyi dolaşıp 3 yıldızı topla!",
                "range(12) içinde duvar_var(), saga_don(), yildiz_var(), yildiz_topla()."),
            Create(49, 3, "3. Bölüm: if + for Ustası", "Ustalık Ön Finali", "Çoklu Renk + Yıldız", "🔥",
                "8 adımda 3 renkli köşeyi dön ve 3 yıldızı topla!",
                "range(8) içinde ileri_git(), yildiz_var(), sari_karo() ve mor_karo()."),
            Create(50, 3, "3. Bölüm: if + for Ustası", "50. Görev: Büyük Python Ustası", "if / elif + for Final", "👑",
                "Tüm Python becerilerini birleştir: 9 adımda 4 yıldız ve 3 dönüşle zafere ulaş!",
                "for, range(9), yildiz_var(), sari_karo(), saga_don(), sola_don() parçalarını yerleştir.")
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
            NextId = id < 50 ? id + 1 : 0
        };
    }

    public IReadOnlyList<PythonTaskModel> GetAllTasks() => _tasks;

    public IReadOnlyList<PythonTaskModel> GetTasksByChapter(int chapterId) =>
        _tasks.Where(t => t.ChapterId == chapterId).ToList().AsReadOnly();

    public PythonTaskModel? GetTaskById(int id) =>
        _tasksById.TryGetValue(id, out var task) ? task : null;

    public int GetTotalTaskCount() => _tasks.Count;
}
