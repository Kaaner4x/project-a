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
            Create(1, 1, "Python Öğrenme", "İlk Karar", "🔮 if / else", "🧭",
                "Kodu oku ve Püskül'ün gideceği yolu seç.",
                ""),
            Create(2, 1, "Python Öğrenme", "Eşitlik ve Fark", "🔮 == ve !=", "⚖️",
                "Karşılaştırmayı hesapla ve doğru yolu seç.",
                ""),
            Create(3, 1, "Python Öğrenme", "Büyük veya Eşit", "🔮 >= ve <=", "📏",
                "Koşulun sonucunu bul ve Püskül'ün yolunu seç.",
                ""),
            Create(4, 1, "Python Öğrenme", "Üçlü Yol Ayrımı", "🔮 if / elif / else", "🔮",
                "Üç yoldan hangisine sapacağını tahmin et.",
                ""),
            Create(5, 1, "Python Öğrenme", "İlk Döngü ve Kavşak", "🔁 for + if / else", "🔁",
                "Döngüden sonra Püskül hangi yola sapar?",
                ""),
            Create(6, 1, "Python Öğrenme", "İşlemli Karşılaştırmalar", "🧮 for + if / elif / else", "🧮",
                "İşlemleri hesapla ve doğru yolu seç.",
                ""),
            Create(7, 1, "Python Öğrenme", "Döngü İçinde Koşul", "🧩 İç İçe for + if", "🧩",
                "İç içe blokları takip edip doğru yolu seç.",
                ""),
            Create(8, 1, "Python Öğrenme", "Yıldızlı Yol", "⭐ for + yildiz_var()", "⭐",
                "Yıldızlı yolu izle ve Püskül'ün sapacağı yönü seç.",
                ""),
            Create(9, 1, "Transfer Sınavı", "Kavşak Dedektifi", "🧭 Transfer Sınavı I", "🧭",
                "Kodu adım adım takip et ve doğru yolu seç.",
                ""),
            Create(10, 1, "Transfer Sınavı", "Büyük Yol Ayrımı Finali", "🏆 Transfer Sınavı II", "🏆",
                "Final kodunu incele ve Püskül'ün gideceği yolu seç.",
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
