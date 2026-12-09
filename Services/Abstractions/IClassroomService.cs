using project_a.Domain.Entities;
using project_a.Services.DTOs;

namespace project_a.Services.Abstractions;

public interface IClassroomService
{
    IReadOnlyList<Classroom> GetTeacherClassrooms(int teacherId);
    ServiceResult<Classroom> CreateClassroom(int teacherId, string name, int maxUnlockedChapter = 3);
    bool UpdatePacing(int classroomId, int teacherId, int maxUnlockedChapter);
    ServiceResult<bool> UpdateSettings(int classroomId, int teacherId, ClassroomSettingsInputDto settings);
    ServiceResult<string> RegenerateJoinCode(int classroomId, int teacherId);
    bool RemoveStudent(int classroomId, int studentId, int teacherId);
    bool ResetStudentProgress(int classroomId, int studentId, int teacherId);
    bool DeleteClassroom(int classroomId, int teacherId);
    Classroom? GetOwnedClassroom(int classroomId, int teacherId);
}
