using Microsoft.AspNetCore.Identity;
using project_a.Data.Repositories.Abstractions;
using project_a.Domain.Entities;
using project_a.Services.Abstractions;
using project_a.Services.DTOs;

namespace project_a.Services.Implementations;

public sealed class TeacherAuthService : ITeacherAuthService
{
    private readonly ITeacherRepository _teachers;
    private readonly PasswordHasher<Teacher> _hasher = new();

    public TeacherAuthService(ITeacherRepository teachers)
    {
        _teachers = teachers;
    }

    public ServiceResult<Teacher> Register(string fullName, string email, string password)
    {
        fullName = (fullName ?? string.Empty).Trim();
        email = (email ?? string.Empty).Trim().ToLowerInvariant();
        password ??= string.Empty;

        if (fullName.Length < 2 || fullName.Length > 80)
            return ServiceResult<Teacher>.Fail("Lütfen geçerli bir ad soyad girin (2-80 karakter).");

        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@') || email.Length > 120)
            return ServiceResult<Teacher>.Fail("Lütfen geçerli bir e-posta adresi girin.");

        if (password.Length < 6)
            return ServiceResult<Teacher>.Fail("Şifre en az 6 karakter olmalıdır.");

        if (_teachers.GetByEmail(email) != null)
            return ServiceResult<Teacher>.Fail("Bu e-posta adresi ile zaten kayıtlı bir eğitmen hesabı var.");

        var teacher = new Teacher
        {
            FullName = fullName,
            Email = email,
            CreatedAtUtc = DateTime.UtcNow
        };
        teacher.PasswordHash = _hasher.HashPassword(teacher, password);

        var created = _teachers.Create(teacher);
        return ServiceResult<Teacher>.Ok(created);
    }

    public ServiceResult<Teacher> Authenticate(string email, string password)
    {
        email = (email ?? string.Empty).Trim().ToLowerInvariant();
        password ??= string.Empty;

        var teacher = _teachers.GetByEmail(email);
        if (teacher == null)
            return ServiceResult<Teacher>.Fail("E-posta veya şifre hatalı.");

        var verify = _hasher.VerifyHashedPassword(teacher, teacher.PasswordHash, password);
        if (verify == PasswordVerificationResult.Failed)
            return ServiceResult<Teacher>.Fail("E-posta veya şifre hatalı.");

        return ServiceResult<Teacher>.Ok(teacher);
    }

    public Teacher? GetById(int teacherId) => _teachers.GetById(teacherId);
}
