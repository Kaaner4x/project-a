using project_a.Models;

namespace project_a.Repositories.Abstractions;

/// <summary>
/// Abstraction for accessing the 30-task Python Academy curriculum (SOLID DIP).
/// </summary>
public interface IPythonTaskRepository
{
    IReadOnlyList<PythonTaskModel> GetAllTasks();
    IReadOnlyList<PythonTaskModel> GetTasksByChapter(int chapterId);
    PythonTaskModel? GetTaskById(int id);
    int GetTotalTaskCount();
}
