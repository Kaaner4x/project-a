using System.Collections.Frozen;
using project_a.Models;
using project_a.Repositories.Abstractions;

namespace project_a.Repositories.InMemory;

public sealed class InMemoryTaskRepository : ITaskRepository
{
    private static readonly IReadOnlyList<ChapterModel> Chapters =
    [
        new ChapterModel(
            Id: 1,
            Title: "1. Bölüm: Temel Etkileşimler",
            BiomeKey: "meadow",
            BiomeName: "Ritim Çayırı",
            Description: "Renkli patikayı takip et, temel kodlama bloklarını keşfet ve yıldızları topla!"
        ),
        new ChapterModel(
            Id: 2,
            Title: "2. Bölüm: İkili (Binary) Sayı Sistemi ve Devreler",
            BiomeKey: "crystal",
            BiomeName: "İkili Kod Devresi",
            Description: "0 ve 1'lerin büyülü dünyasında ikili sayı sistemini ve devreleri çöz!"
        ),
        new ChapterModel(
            Id: 3,
            Title: "3. Bölüm: Döngü Labirenti (For)",
            BiomeKey: "forest",
            BiomeName: "Döngü Labirenti",
            Description: "Sürükle-bırak Tekrarla bloklarıyla örüntüleri ve iç içe döngüleri keşfet!"
        ),
        new ChapterModel(
            Id: 4,
            Title: "4. Bölüm: Karar Kalesi (If / Else)",
            BiomeKey: "castle",
            BiomeName: "Karar Kalesi",
            Description: "Duvar, renk ve yıldız sensörleriyle akıllı Eğer / Değilse kararları ver!"
        )
    ];

    private readonly IReadOnlyList<TaskModel> _allTasks;
    private readonly FrozenDictionary<int, TaskModel> _tasksById;
    private readonly FrozenDictionary<int, IReadOnlyList<TaskModel>> _tasksByChapter;
    private readonly FrozenDictionary<int, ChapterModel> _chaptersById;

    public InMemoryTaskRepository()
    {
        var tasks = TaskRepository.GetAll();
        _allTasks = tasks.AsReadOnly();
        _tasksById = tasks.ToFrozenDictionary(t => t.Id);
        _tasksByChapter = tasks
            .GroupBy(t => t.ChapterId)
            .ToFrozenDictionary(
                g => g.Key,
                g => (IReadOnlyList<TaskModel>)g.OrderBy(t => t.Id).ToList().AsReadOnly()
            );
        _chaptersById = Chapters.ToFrozenDictionary(c => c.Id);
    }

    public IReadOnlyList<TaskModel> GetAll() => _allTasks;

    public IReadOnlyList<TaskModel> GetByChapter(int chapterId) =>
        _tasksByChapter.TryGetValue(chapterId, out var tasks) ? tasks : [];

    public TaskModel? GetById(int id) =>
        id > 0 && _tasksById.TryGetValue(id, out var task) ? task : null;

    public int GetTotalCount() => _allTasks.Count;

    public IReadOnlyList<ChapterModel> GetChapters() => Chapters;

    public ChapterModel? GetChapterById(int chapterId) =>
        _chaptersById.TryGetValue(chapterId, out var chapter) ? chapter : null;

    public bool IsValidChapter(int chapterId) => _tasksByChapter.ContainsKey(chapterId);
}
