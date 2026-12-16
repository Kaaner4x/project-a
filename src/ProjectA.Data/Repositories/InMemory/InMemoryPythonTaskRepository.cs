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
            Create(1, 1, "Python Öğrenme", "İlk Yol Ayrımı", "🔀 if · Tamamla", "🧭",
                "Karşılaştırma doğruysa Püskül sol yola sapar! Uygun karşılaştırmayı seçip kodu çalıştır.",
                ""),
            Create(2, 1, "Python Öğrenme", "İki Yol, Bir Karar", "🔀 if / else · Tamamla", "🛤️",
                "Koşul yanlış olduğunda else yolu çalışır! Boşlukları doldurarak Püskül'ü sağ yoldaki bayrağa yönlendir.",
                ""),
            Create(3, 1, "Python Öğrenme", "Üçlü Yol Ayrımı", "🔮 if / elif / else · Tahmin Et", "🔮",
                "Python kodunu oku ve Püskül'ün sapacağı yolu (Sol, Düz veya Sağ) tahmin et!",
                ""),
            Create(4, 1, "Python Öğrenme", "Aynı Yolda Tekrar", "🔁 for · Tamamla", "🔁",
                "Tek bir for döngüsüyle Püskül'ü 4 adım düz yolda ilerleterek bayrağa ulaştır!",
                ""),
            Create(5, 1, "Python Öğrenme", "Yol Üstü Yıldızlar", "🧱 for + Girinti · Sırala", "⭐",
                "Satırları doğru sıraya diz ve girintileri ayarlayarak 3 yıldızı toplayıp sağ yola sap!",
                ""),
            Create(6, 1, "Python Öğrenme", "Bozuk Kavşak", "🐞 for + if / else · Hata Avı", "🐞",
                "Koddaki 2 hatayı bulup düzelterek Püskül'ü 3 adım ilerletip sol yoldaki bayrağa ulaştır!",
                ""),
            Create(7, 1, "Python Öğrenme", "Karşılaştırmalı Kavşak", "🧩 for + if / else · Tamamla", "🧩",
                "Boşlukları doldurarak Püskül'ü 2 adım ilerlet ve sol yoldaki bayrağa ulaştır!",
                ""),
            Create(8, 1, "Python Öğrenme", "Yıldızlı Yol Ayrımı", "🧱 for + if · Sırala", "🐾",
                "Satırları ve girintileri doğru kurarak yol üstündeki yıldızları toplayıp sol yola sap!",
                ""),
            Create(9, 1, "Transfer Sınavı", "Kavşak Dedektifi", "🧭 Transfer · Tahmin Et", "🧭",
                "Sınav: Kodu zihninde adım adım çalıştır ve Püskül'ün sapacağı yolu bul!",
                ""),
            Create(10, 1, "Transfer Sınavı", "Büyük Yol Ayrımı Finali", "🏆 Final · Hata Avı", "🏆",
                "Final: Bozuk koddaki 2 hatayı bulup düzelterek yıldızları topla ve sol yoldaki bayrağa ulaş!",
                "")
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
