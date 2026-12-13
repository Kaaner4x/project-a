using System.Security.Cryptography;
using System.Text.RegularExpressions;
using ProjectA.Data.Repositories.Abstractions;
using ProjectA.Domain.Entities;
using ProjectA.Services.Abstractions;
using ProjectA.Services.DTOs;

namespace ProjectA.Services.Implementations;

public sealed partial class ClassroomService : IClassroomService
{
    private const string CodeChars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private readonly IClassroomRepository _classrooms;
    private readonly IStudentRepository _students;
    private readonly IStudentProgressRepository _progress;

    public ClassroomService(
        IClassroomRepository classrooms,
        IStudentRepository students,
        IStudentProgressRepository progress)
    {
        _classrooms = classrooms;
        _students = students;
        _progress = progress;
    }

    public IReadOnlyList<Classroom> GetTeacherClassrooms(int teacherId) =>
        _classrooms.GetByTeacherId(teacherId);

    public ServiceResult<Classroom> CreateClassroom(int teacherId, string name, int maxUnlockedChapter = 3)
    {
        name = (name ?? string.Empty).Trim();
        if (name.Length < 2 || name.Length > 60)
            return ServiceResult<Classroom>.Fail("Sınıf adı 2 ile 60 karakter arasında olmalıdır.");

        string joinCode = GenerateUniqueJoinCode();
        var classroom = new Classroom
        {
            TeacherId = teacherId,
            Name = name,
            JoinCode = joinCode,
            MaxUnlockedChapter = Math.Clamp(maxUnlockedChapter, 1, 3),
            IsActive = true,
            CreatedAtUtc = DateTime.UtcNow
        };

        return ServiceResult<Classroom>.Ok(_classrooms.Create(classroom));
    }

    public bool UpdatePacing(int classroomId, int teacherId, int maxUnlockedChapter) =>
        _classrooms.UpdateMaxUnlockedChapter(classroomId, teacherId, Math.Clamp(maxUnlockedChapter, 1, 3));

    public ServiceResult<bool> UpdateSettings(int classroomId, int teacherId, ClassroomSettingsInputDto settings)
    {
        if (GetOwnedClassroom(classroomId, teacherId) == null)
            return ServiceResult<bool>.Fail("Bu sınıf üzerinde yetkiniz yok.");

        string announcement = (settings.AnnouncementText ?? string.Empty).Trim();
        if (announcement.Length > 280)
            announcement = announcement[..280];

        int tStart = Math.Clamp(settings.TargetStartTask, 1, 50);
        int tEnd = Math.Clamp(settings.TargetEndTask, 0, 50);
        if (tEnd > 0 && tEnd < tStart)
        {
            return ServiceResult<bool>.Fail("Ödev bitiş görevi başlangıç görevinden küçük olamaz.");
        }

        DateTime? dueDate = null;
        if (!string.IsNullOrWhiteSpace(settings.TargetDueDate) &&
            DateTime.TryParse(settings.TargetDueDate, System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.AssumeUniversal, out var parsed))
        {
            dueDate = DateTime.SpecifyKind(parsed.Date.AddHours(23).AddMinutes(59), DateTimeKind.Utc);
        }

        bool ok = _classrooms.UpdateSettings(
            classroomId,
            teacherId,
            announcement,
            tStart,
            tEnd,
            tEnd > 0 ? dueDate : null,
            settings.IsJoinOpen,
            settings.ShowLeaderboard);

        return ok ? ServiceResult<bool>.Ok(true) : ServiceResult<bool>.Fail("Ayarlar kaydedilemedi.");
    }

    public ServiceResult<string> RegenerateJoinCode(int classroomId, int teacherId)
    {
        if (GetOwnedClassroom(classroomId, teacherId) == null)
            return ServiceResult<string>.Fail("Sınıf bulunamadı.");

        string newCode = GenerateUniqueJoinCode();
        bool ok = _classrooms.UpdateJoinCode(classroomId, teacherId, newCode);
        return ok ? ServiceResult<string>.Ok(newCode) : ServiceResult<string>.Fail("Sınıf kodu yenilenemedi.");
    }

    public ServiceResult<string> RenameStudent(int classroomId, int studentId, int teacherId, string newFullName)
    {
        if (GetOwnedClassroom(classroomId, teacherId) == null)
            return ServiceResult<string>.Fail("Bu sınıf üzerinde yetkiniz yok.");

        newFullName = (newFullName ?? string.Empty).Trim();
        if (!StudentUsernameRegex().IsMatch(newFullName))
            return ServiceResult<string>.Fail("Kullanıcı adı 2–40 karakter olmalı ve yalnızca harf, rakam, boşluk, alt çizgi (_), tire (-) veya nokta (.) içermelidir.");

        var student = _students.GetById(studentId);
        if (student == null || student.ClassroomId != classroomId)
            return ServiceResult<string>.Fail("Öğrenci bu sınıfta bulunamadı.");

        var conflict = _students.FindInClassroom(classroomId, newFullName, student.GradeSection);
        if (conflict != null && conflict.Id != studentId)
            return ServiceResult<string>.Fail("Aynı sınıf seviyesinde bu kullanıcı adına sahip başka bir öğrenci zaten var.");

        bool ok = _students.UpdateFullName(studentId, classroomId, newFullName);
        return ok ? ServiceResult<string>.Ok(newFullName) : ServiceResult<string>.Fail("Öğrenci adı güncellenemedi.");
    }

    public bool RemoveStudent(int classroomId, int studentId, int teacherId)
    {
        if (GetOwnedClassroom(classroomId, teacherId) == null) return false;
        return _students.Delete(studentId, classroomId);
    }

    public bool ResetStudentProgress(int classroomId, int studentId, int teacherId)
    {
        if (GetOwnedClassroom(classroomId, teacherId) == null) return false;
        var student = _students.GetById(studentId);
        if (student == null || student.ClassroomId != classroomId) return false;
        _progress.DeleteByStudentId(studentId);
        return true;
    }

    public bool DeleteClassroom(int classroomId, int teacherId) =>
        _classrooms.Delete(classroomId, teacherId);

    public Classroom? GetOwnedClassroom(int classroomId, int teacherId)
    {
        var classroom = _classrooms.GetById(classroomId);
        return classroom != null && classroom.TeacherId == teacherId ? classroom : null;
    }

    private string GenerateUniqueJoinCode()
    {
        Span<char> suffix = stackalloc char[4];
        for (int attempt = 0; attempt < 25; attempt++)
        {
            for (int i = 0; i < 4; i++)
            {
                suffix[i] = CodeChars[RandomNumberGenerator.GetInt32(CodeChars.Length)];
            }
            string candidate = $"PSK-{new string(suffix)}";
            if (_classrooms.GetByJoinCode(candidate) == null)
            {
                return candidate;
            }
        }
        return $"PSK-{RandomNumberGenerator.GetInt32(1000, 9999)}";
    }

    [GeneratedRegex(@"^[a-zA-Z0-9çğıöşüÇĞİÖŞÜ _.\-]{2,40}$", RegexOptions.CultureInvariant)]
    private static partial Regex StudentUsernameRegex();
}
