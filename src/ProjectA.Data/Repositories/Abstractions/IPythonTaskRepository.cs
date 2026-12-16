using ProjectA.Domain.Entities;

namespace ProjectA.Data.Repositories.Abstractions;

public interface IPythonTaskRepository
{
    IReadOnlyList<PythonTask> GetAllTasks();
    IReadOnlyList<PythonTask> GetTasksByChapter(int chapterId);
    PythonTask? GetTaskById(int id);
    int GetTotalTaskCount();
}
