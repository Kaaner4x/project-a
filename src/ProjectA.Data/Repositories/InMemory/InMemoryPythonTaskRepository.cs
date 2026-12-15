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
            Create(1, 1, "Mantık Sınavı", "Doğru Kapı", "Doğru / Yanlış", "✅",
                "Koşulun çalışması için doğru cevabı seç ve Püskül'ü bayrağa ulaştır!",
                ""),
            Create(2, 1, "Mantık Sınavı", "Düz Yol", "Koşulu Atlama", "➡️",
                "Sağa dönmeden düz ilerlemek için koşulun ne olması gerektiğini bul!",
                ""),
            Create(3, 1, "Mantık Sınavı", "Büyük mü Küçük mü?", "Karşılaştırma", "⚖️",
                "Doğru sonucu veren karşılaştırmayı seç ve yıldızı toplayıp bayrağa ulaş!",
                ""),
            Create(4, 1, "Mantık Sınavı", "Yanlışsa Diğer Yol", "İki Seçenek", "🔀",
                "Sola dönmek için hangi koşulun seçilmesi gerektiğini hesapla!",
                ""),
            Create(5, 1, "Mantık Sınavı", "Toplama Eşitliği", "İşlem Kontrolü", "➕",
                "İki ayrı koşulun da çalışması için doğru eşitlikleri yerleştir!",
                ""),
            Create(6, 1, "Mantık Sınavı", "İki Seçenekli Kavşak", "Sıralı Kontrol", "🚦",
                "İlk bloğu atlayıp ikinci bloğu çalıştıracak doğru soruları seç!",
                ""),
            Create(7, 1, "Mantık Sınavı", "Tekrarlı Yürüyüş", "Döngü + Koşul", "⭐",
                "Hem dönüş hem de yıldız toplama koşullarını doğru hesaplayarak tamamla!",
                ""),
            Create(8, 1, "Mantık Sınavı", "Değil Kuralı", "Ters Mantık", "🔄",
                "Ters mantık ifadelerinin sonucunu bul ve doğru yolu aç!",
                ""),
            Create(9, 1, "Mantık Sınavı", "Eşit Değil Kuralı", "Karşılaştırma", "🔗",
                "Eşit değil ve en az karşılaştırmalarını hesapla, yıldızları topla!",
                ""),
            Create(10, 1, "Mantık Sınavı", "Büyük Mantık Finali", "Büyük Final", "🏆",
                "Tüm mantık sorularını doğru değerlendirerek final parkurunu bitir!",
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
