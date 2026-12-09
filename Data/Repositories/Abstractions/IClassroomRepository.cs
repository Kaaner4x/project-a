using project_a.Domain.Entities;

namespace project_a.Data.Repositories.Abstractions;

public interface IClassroomRepository
{
    IReadOnlyList<Classroom> GetByTeacherId(int teacherId);
    Classroom? GetById(int id);
    Classroom? GetByJoinCode(string joinCode);
    Classroom Create(Classroom classroom);
    bool UpdateMaxUnlockedChapter(int classroomId, int teacherId, int maxChapter);
    bool UpdateSettings(
        int classroomId,
        int teacherId,
        string announcementText,
        int targetStartTask,
        int targetEndTask,
        DateTime? targetDueDateUtc,
        bool isJoinOpen,
        bool showLeaderboard);
    bool UpdateJoinCode(int classroomId, int teacherId, string newJoinCode);
    bool Delete(int classroomId, int teacherId);
}
