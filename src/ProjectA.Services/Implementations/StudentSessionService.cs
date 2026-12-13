using System.Text.RegularExpressions;
using ProjectA.Data.Repositories.Abstractions;
using ProjectA.Domain.Entities;
using ProjectA.Services.Abstractions;
using ProjectA.Services.DTOs;

namespace ProjectA.Services.Implementations;

public sealed partial class StudentSessionService : IStudentSessionService
{
    private readonly IClassroomRepository _classrooms;
    private readonly IStudentRepository _students;
    private readonly IStudentProgressRepository _progress;

    public StudentSessionService(
        IClassroomRepository classrooms,
        IStudentRepository students,
        IStudentProgressRepository progress)
    {
        _classrooms = classrooms;
        _students = students;
        _progress = progress;
    }

    public ServiceResult<StudentJoinResultDto> JoinOrResume(string joinCode, string fullName, string gradeSection)
    {
        joinCode = (joinCode ?? string.Empty).Trim().ToUpperInvariant();
        fullName = (fullName ?? string.Empty).Trim();
        gradeSection = (gradeSection ?? string.Empty).Trim();

        if (string.IsNullOrWhiteSpace(joinCode))
            return ServiceResult<StudentJoinResultDto>.Fail("Lütfen öğretmeninin verdiği sınıf kodunu gir.");

        if (!UsernameRegex().IsMatch(fullName))
            return ServiceResult<StudentJoinResultDto>.Fail("Kullanıcı adı 2–40 karakter olmalı ve yalnızca harf, rakam, boşluk, alt çizgi (_), tire (-) veya nokta (.) içermelidir.");

        string? normalizedGrade = NormalizeGradeLevel(gradeSection);
        if (normalizedGrade == null)
            return ServiceResult<StudentJoinResultDto>.Fail("Lütfen 1. Sınıf ile 12. Sınıf arasında bir sınıf seç.");
        gradeSection = normalizedGrade;

        var classroom = _classrooms.GetByJoinCode(joinCode);
        if (classroom == null || !classroom.IsActive)
            return ServiceResult<StudentJoinResultDto>.Fail("Bu sınıf kodu bulunamadı. Kodunu kontrol edip tekrar dene!");

        var now = DateTime.UtcNow;
        var existing = _students.FindInClassroom(classroom.Id, fullName, gradeSection);
        bool isReturning = existing != null;
        Student student;

        if (existing != null)
        {
            _students.TouchLastActive(existing.Id, now);
            student = existing;
        }
        else
        {
            if (!classroom.IsJoinOpen)
                return ServiceResult<StudentJoinResultDto>.Fail("Bu sınıf şu an yeni öğrenci katılımına kapalı. Öğretmeninle iletişime geç!");

            student = _students.Create(new Student
            {
                ClassroomId = classroom.Id,
                FullName = fullName,
                GradeSection = gradeSection,
                PinHash = string.Empty,
                CreatedAtUtc = now,
                LastActiveAtUtc = now
            });
        }

        var completedIds = _progress.GetByStudentId(student.Id)
            .Where(s => s.IsCompleted)
            .Select(s => s.TaskId)
            .OrderBy(id => id)
            .ToList();

        return ServiceResult<StudentJoinResultDto>.Ok(new StudentJoinResultDto
        {
            StudentId = student.Id,
            ClassroomId = classroom.Id,
            ClassroomName = classroom.Name,
            JoinCode = classroom.JoinCode,
            FullName = student.FullName,
            GradeSection = student.GradeSection,
            MaxUnlockedChapter = classroom.MaxUnlockedChapter,
            CompletedTaskIds = completedIds,
            IsReturningStudent = isReturning,
            AnnouncementText = classroom.AnnouncementText,
            TargetStartTask = classroom.TargetStartTask,
            TargetEndTask = classroom.TargetEndTask,
            TargetDueDateUtc = classroom.TargetDueDateUtc,
            ShowLeaderboard = classroom.ShowLeaderboard
        });
    }

    public StudentJoinResultDto? GetStudentState(int studentId)
    {
        var student = _students.GetById(studentId);
        if (student == null) return null;

        var classroom = _classrooms.GetById(student.ClassroomId);
        if (classroom == null || !classroom.IsActive) return null;

        var completedIds = _progress.GetByStudentId(student.Id)
            .Where(s => s.IsCompleted)
            .Select(s => s.TaskId)
            .OrderBy(id => id)
            .ToList();

        return new StudentJoinResultDto
        {
            StudentId = student.Id,
            ClassroomId = classroom.Id,
            ClassroomName = classroom.Name,
            JoinCode = classroom.JoinCode,
            FullName = student.FullName,
            GradeSection = student.GradeSection,
            MaxUnlockedChapter = classroom.MaxUnlockedChapter,
            CompletedTaskIds = completedIds,
            IsReturningStudent = true,
            AnnouncementText = classroom.AnnouncementText,
            TargetStartTask = classroom.TargetStartTask,
            TargetEndTask = classroom.TargetEndTask,
            TargetDueDateUtc = classroom.TargetDueDateUtc,
            ShowLeaderboard = classroom.ShowLeaderboard
        };
    }

    public bool IsTaskUnlockedForStudent(int studentId, int taskId)
    {
        if (taskId < 1 || taskId > 50) return false;
        var student = _students.GetById(studentId);
        if (student == null) return true; // Guest fallback

        var classroom = _classrooms.GetById(student.ClassroomId);
        if (classroom == null || !classroom.IsActive) return false;

        int maxAllowedTaskId = MaxTaskIdForChapter(classroom.MaxUnlockedChapter);
        return taskId <= maxAllowedTaskId;
    }

    public bool RecordTelemetry(int studentId, TelemetryEventDto telemetry)
    {
        if (telemetry == null || telemetry.TaskId < 1 || telemetry.TaskId > 50) return false;

        var student = _students.GetById(studentId);
        if (student == null) return false;

        var classroom = _classrooms.GetById(student.ClassroomId);
        if (classroom == null || !classroom.IsActive) return false;

        if (telemetry.TaskId > MaxTaskIdForChapter(classroom.MaxUnlockedChapter))
            return false;

        var now = DateTime.UtcNow;
        bool isCompleted = string.Equals(telemetry.EventType, "complete", StringComparison.OrdinalIgnoreCase);
        int syntaxErr = string.Equals(telemetry.EventType, "syntax_error", StringComparison.OrdinalIgnoreCase) ? 1 : 0;
        int logicErr = string.Equals(telemetry.EventType, "logic_error", StringComparison.OrdinalIgnoreCase) ? 1 : 0;
        int hint = string.Equals(telemetry.EventType, "hint", StringComparison.OrdinalIgnoreCase) ? 1 : 0;
        int attempt = (isCompleted || syntaxErr > 0 || logicErr > 0 || string.Equals(telemetry.EventType, "attempt", StringComparison.OrdinalIgnoreCase)) ? 1 : 0;

        _progress.RecordEvent(
            studentId,
            telemetry.TaskId,
            isCompleted,
            attempt,
            syntaxErr,
            logicErr,
            hint,
            Math.Clamp(telemetry.ElapsedSeconds, 0, 1800),
            now);

        _students.TouchLastActive(studentId, now);
        return true;
    }

    private static int MaxTaskIdForChapter(int maxUnlockedChapter) => maxUnlockedChapter switch
    {
        <= 1 => 15,
        2 => 30,
        _ => 50
    };

    private static string? NormalizeGradeLevel(string rawGrade)
    {
        if (string.IsNullOrWhiteSpace(rawGrade)) return null;
        string trimmed = rawGrade.Trim();

        if (int.TryParse(trimmed, out int numeric) && numeric >= 1 && numeric <= 12)
            return $"{numeric}. Sınıf";

        for (int g = 1; g <= 12; g++)
        {
            string expected = $"{g}. Sınıf";
            if (string.Equals(trimmed, expected, StringComparison.OrdinalIgnoreCase))
                return expected;
        }

        return null;
    }

    [GeneratedRegex(@"^[a-zA-Z0-9çğıöşüÇĞİÖŞÜ _.\-]{2,40}$", RegexOptions.CultureInvariant)]
    private static partial Regex UsernameRegex();
}
