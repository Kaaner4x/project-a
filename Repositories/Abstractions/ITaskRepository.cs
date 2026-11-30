using project_a.Models;

namespace project_a.Repositories.Abstractions;

public interface ITaskRepository
{
    IReadOnlyList<TaskModel> GetAll();
    IReadOnlyList<TaskModel> GetByChapter(int chapterId);
    TaskModel? GetById(int id);
    int GetTotalCount();
    IReadOnlyList<ChapterModel> GetChapters();
    ChapterModel? GetChapterById(int chapterId);
    bool IsValidChapter(int chapterId);
}
