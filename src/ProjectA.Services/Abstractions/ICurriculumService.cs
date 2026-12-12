using ProjectA.Domain.Entities;

namespace ProjectA.Services.Abstractions;

/// <summary>
/// Business Services contract for accessing the Python Academy curriculum.
/// Presentation layer interacts exclusively with this service instead of Data repositories.
/// </summary>
public interface ICurriculumService
{
    IReadOnlyList<PythonTask> GetAllTasks();
    IReadOnlyList<PythonTask> GetTasksByChapter(int chapterId);
    PythonTask? GetTaskById(int id);
    int GetTotalTaskCount();
}
