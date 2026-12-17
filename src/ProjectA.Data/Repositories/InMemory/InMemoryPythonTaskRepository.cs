using ProjectA.Domain.Entities;
using ProjectA.Data.Repositories.Abstractions;

namespace ProjectA.Data.Repositories.InMemory;

public sealed class InMemoryPythonTaskRepository : IPythonTaskRepository
{
    private readonly IReadOnlyList<PythonTask> _tasks;
    private readonly Dictionary<int, PythonTask> _tasksById;
    private readonly Dictionary<string, PythonTask> _tasksBySlug;

    public InMemoryPythonTaskRepository()
    {
        var list = new List<PythonTask>
        {
            Create(1, "ilk-karar", 1, "Python Öğrenme", "İlk Karar", "🔮 if / else", "🧭",
                "Kodu oku ve Püskül'ün gideceği yolu seç.",
                ""),
            Create(2, "karsilastirmalar", 1, "Python Öğrenme", "Karşılaştırmalar", "⚖️ ==, !=, >=, <=", "⚖️",
                "Karşılaştırmayı hesapla ve doğru yolu seç.",
                ""),
            Create(3, "uclu-yol-ayrimi", 1, "Python Öğrenme", "Üçlü Yol Ayrımı", "🔮 if / elif / else", "🔮",
                "Üç yoldan hangisine sapacağını seç.",
                ""),
            Create(4, "ic-ice-karar", 1, "Python Öğrenme", "İç İçe Karar", "🔀 İç İçe if / else", "🔀",
                "Dış ve iç koşulları sırayla takip edip yolu seç.",
                ""),
            Create(5, "ilk-dongu-ve-kapilar", 1, "Python Öğrenme", "İlk Döngü ve Kapılar", "🔁 for + Kapılar", "🚪",
                "Adımları say ve Püskül'ün gireceği kapıyı seç.",
                ""),
            Create(6, "dongu-ve-karar", 1, "Python Öğrenme", "Döngü ve Karar", "🔁 for + if / else", "🛤️",
                "Kaçıncı adımda hangi kapıya döneceğini bul.",
                ""),
            Create(7, "dongu-ve-ek-adim", 1, "Python Öğrenme", "Döngü ve Ek Adım", "🧮 for + duz_git()", "🧮",
                "Toplam adım sayısını hesapla ve doğru kapıyı seç.",
                ""),
            Create(8, "uclu-karar-kapilari", 1, "Python Öğrenme", "Üçlü Karar Kapıları", "🔮 for + if / elif / else", "🔮",
                "Koşulları sırayla kontrol edip kapıyı seç.",
                ""),
            Create(9, "kapi-dedektifi", 1, "Transfer Sınavı", "Kapı Dedektifi", "🧭 Transfer Sınavı I", "🧭",
                "Kodu adım adım takip et ve doğru kapıyı seç.",
                ""),
            Create(10, "buyuk-kapi-finali", 1, "Transfer Sınavı", "Büyük Kapı Finali", "🏆 Transfer Sınavı II", "🏆",
                "Final kodunu incele ve Püskül'ün gireceği kapıyı seç.",
                "")
        };

        for (int i = 0; i < list.Count; i++)
        {
            list[i].PreviousId = i > 0 ? list[i - 1].Id : 0;
            list[i].NextId = i < list.Count - 1 ? list[i + 1].Id : 0;
            list[i].PreviousSlug = i > 0 ? list[i - 1].Slug : string.Empty;
            list[i].NextSlug = i < list.Count - 1 ? list[i + 1].Slug : string.Empty;
        }

        _tasks = list;
        _tasksById = list.ToDictionary(t => t.Id);
        _tasksBySlug = list.ToDictionary(t => t.Slug, StringComparer.OrdinalIgnoreCase);
    }

    public IReadOnlyList<PythonTask> GetAllTasks() => _tasks;

    public IReadOnlyList<PythonTask> GetTasksByChapter(int chapterId) =>
        _tasks.Where(t => t.ChapterId == chapterId).ToList();

    public PythonTask? GetTaskById(int id) =>
        _tasksById.TryGetValue(id, out var task) ? task : null;

    public PythonTask? GetTaskBySlug(string slug) =>
        !string.IsNullOrWhiteSpace(slug) && _tasksBySlug.TryGetValue(slug.Trim(), out var task) ? task : null;

    public int GetTotalTaskCount() => _tasks.Count;

    private static PythonTask Create(
        int id,
        string slug,
        int chapterId,
        string chapterTitle,
        string title,
        string concept,
        string icon,
        string instruction,
        string hint) => new()
    {
        Id = id,
        Slug = slug,
        ChapterId = chapterId,
        ChapterTitle = chapterTitle,
        Title = title,
        Concept = concept,
        Icon = icon,
        Instruction = instruction,
        Hint = hint
    };
}
