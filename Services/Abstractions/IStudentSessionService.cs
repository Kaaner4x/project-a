using project_a.Services.DTOs;

namespace project_a.Services.Abstractions;

public interface IStudentSessionService
{
    ServiceResult<StudentJoinResultDto> JoinOrResume(string joinCode, string fullName, string gradeSection);
    StudentJoinResultDto? GetStudentState(int studentId);
    bool RecordTelemetry(int studentId, TelemetryEventDto telemetry);
}
