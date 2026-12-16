using ProjectA.Domain.Entities;

namespace ProjectA.Services.Abstractions;

public interface ICurriculumService
{
    IReadOnlyList<PythonTask> GetAllTasks();
    IReadOnlyList<PythonTask> GetTasksByChapter(int chapterId);
    PythonTask? GetTaskById(int id);
    int GetTotalTaskCount();
}
