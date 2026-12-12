using ProjectA.Domain.Entities;

namespace ProjectA.Data.Repositories.Abstractions;

/// <summary>
/// Data-layer abstraction for accessing the 50-task Python Academy curriculum (SOLID DIP).
/// </summary>
public interface IPythonTaskRepository
{
    IReadOnlyList<PythonTask> GetAllTasks();
    IReadOnlyList<PythonTask> GetTasksByChapter(int chapterId);
    PythonTask? GetTaskById(int id);
    int GetTotalTaskCount();
}
