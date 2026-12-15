using ProjectA.Domain.Entities;
using ProjectA.Data.Repositories.Abstractions;

namespace ProjectA.Data.Repositories.InMemory;

public sealed class InMemoryPythonTaskRepository : IPythonTaskRepository
{
    private readonly IReadOnlyList<PythonTask> _tasks;
    private readonly Dictionary<int, PythonTask> _tasksById;

    public InMemoryPythonTaskRepository()
    {
        var list = new List<PythonTask>
        {
            Create(1, 1, "Kodlama Testi", "Köşedeki Engel", "Karar Verme", "🧱",
                "Önünde duvar varsa Püskül sağa dönüp bayrağa yürüsün!",
                "Koşul boşluğuna duvar_var(), komut boşluğuna saga_don() yerleştir."),
            Create(2, 1, "Kodlama Testi", "Renkli Kavşak", "Çoklu Seçim", "🚦",
                "Sarı karede sağa dön, yoldaki yıldızı topla ve bayrağa ulaş!",
                "Önce sari_karo() ile saga_don(), sonra yildiz_var() ile yildiz_topla() kullan."),
            Create(3, 1, "Kodlama Testi", "Ritmik Yıldızlar", "Tekrarlı Adım", "⭐",
                "Tek bir döngüyle 4 adım ilerleyip tüm yıldızları topla!",
                "range(4) içinde ileri_git() ve yildiz_topla() yer almalı."),
            Create(4, 1, "Kodlama Testi", "İki Dönemeç", "Ardışık Tekrar", "↪️",
                "4 adım sağa git, yıldızı topla, sağa dön ve 3 adım aşağı in!",
                "İlk tekrar range(4), arada saga_don(), ikinci tekrar range(3)."),
            Create(5, 1, "Kodlama Testi", "Seçici Avcı", "Tekrar + Kontrol", "🎯",
                "5 adım yürü ama yalnızca yıldız bulunan karelerde yıldız topla!",
                "range(5) içinde ileri_git(), ardından yildiz_var() varsa yildiz_topla()."),
            Create(6, 1, "Kodlama Testi", "Duvar Takipçisi", "Tekrar + İki Yol", "🛡️",
                "7 adımda duvarı görünce sağa dön, duvar yoksa ileri git!",
                "range(7) içinde duvar_var() doğruysa saga_don(), değilse ileri_git()."),
            Create(7, 1, "Kodlama Testi", "Renkli Labirent", "Tekrar + Renk Yönü", "🌈",
                "6 adımda mor karede sola, sarı karede sağa dönerek bayrağa ulaş!",
                "range(6) içinde ileri_git(), sari_karo() → saga_don(), mor_karo() → sola_don()."),
            Create(8, 1, "Kodlama Testi", "Merdiven Tırmanışı", "Desen Tekrarı", "🪜",
                "3 basamaklı merdiveni her basamaktaki yıldızı toplayarak tırman!",
                "range(3) içinde ileri_git(), sola_don(), ileri_git(), yildiz_topla(), saga_don()."),
            Create(9, 1, "Kodlama Testi", "Çift Koşullu Kanyon", "Çoklu Kontrol", "🧭",
                "6 adımda hem yıldızları topla hem de duvara gelince sağa dön!",
                "range(6) içinde ileri_git(); ardından yildiz_var() ve duvar_var() kontrolleri."),
            Create(10, 1, "Kodlama Testi", "Ustalık Sınavı", "Büyük Final", "🏆",
                "8 adımda yıldızları topla, mor karede sola, sarı karede sağa dön!",
                "range(8) içinde ileri_git(), yildiz_var() → topla, sari_karo() → sağa, mor_karo() → sola.")
        };

        for (int i = 0; i < list.Count; i++)
        {
            list[i].PreviousId = i > 0 ? list[i - 1].Id : 0;
            list[i].NextId = i < list.Count - 1 ? list[i + 1].Id : 0;
        }

        _tasks = list;
        _tasksById = list.ToDictionary(t => t.Id);
    }

    public IReadOnlyList<PythonTask> GetAllTasks() => _tasks;

    public IReadOnlyList<PythonTask> GetTasksByChapter(int chapterId) =>
        _tasks.Where(t => t.ChapterId == chapterId).ToList();

    public PythonTask? GetTaskById(int id) =>
        _tasksById.TryGetValue(id, out var task) ? task : null;

    public int GetTotalTaskCount() => _tasks.Count;

    private static PythonTask Create(
        int id,
        int chapterId,
        string chapterTitle,
        string title,
        string concept,
        string icon,
        string instruction,
        string hint) => new()
    {
        Id = id,
        ChapterId = chapterId,
        ChapterTitle = chapterTitle,
        Title = title,
        Concept = concept,
        Icon = icon,
        Instruction = instruction,
        Hint = hint
    };
}
