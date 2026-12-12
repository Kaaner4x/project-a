using ProjectA.Services.DTOs;

namespace ProjectA.Services.Abstractions;

public interface IStudentSessionService
{
    ServiceResult<StudentJoinResultDto> JoinOrResume(string joinCode, string fullName, string gradeSection, string pin = "");
    StudentJoinResultDto? GetStudentState(int studentId);
    bool IsTaskUnlockedForStudent(int studentId, int taskId);
    bool RecordTelemetry(int studentId, TelemetryEventDto telemetry);
}
