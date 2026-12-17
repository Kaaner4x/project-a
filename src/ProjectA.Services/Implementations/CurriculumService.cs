using ProjectA.Data.Repositories.Abstractions;
using ProjectA.Domain.Entities;
using ProjectA.Services.Abstractions;

namespace ProjectA.Services.Implementations;

public sealed class CurriculumService : ICurriculumService
{
    private readonly IPythonTaskRepository _taskRepository;

    public CurriculumService(IPythonTaskRepository taskRepository)
    {
        _taskRepository = taskRepository;
    }

    public IReadOnlyList<PythonTask> GetAllTasks() => _taskRepository.GetAllTasks();

    public IReadOnlyList<PythonTask> GetTasksByChapter(int chapterId)
    {
        if (chapterId < 1 || chapterId > 3) return Array.Empty<PythonTask>();
        return _taskRepository.GetTasksByChapter(chapterId);
    }

    public PythonTask? GetTaskById(int id)
    {
        if (id < 1) return null;
        return _taskRepository.GetTaskById(id);
    }

    public PythonTask? GetTaskBySlug(string slug)
    {
        if (string.IsNullOrWhiteSpace(slug)) return null;
        return _taskRepository.GetTaskBySlug(slug.Trim().ToLowerInvariant());
    }

    public int GetTotalTaskCount() => _taskRepository.GetTotalTaskCount();
}
