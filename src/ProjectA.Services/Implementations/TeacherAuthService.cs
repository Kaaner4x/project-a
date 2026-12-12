using System.Security.Cryptography;
using ProjectA.Data.Repositories.Abstractions;
using ProjectA.Domain.Entities;
using ProjectA.Services.Abstractions;
using ProjectA.Services.DTOs;

namespace ProjectA.Services.Implementations;

public sealed class TeacherAuthService : ITeacherAuthService
{
    private const int SaltSize = 16;
    private const int KeySize = 32;
    private const int Iterations = 100_000;
    private readonly ITeacherRepository _teachers;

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
            PasswordHash = HashPassword(password),
            CreatedAtUtc = DateTime.UtcNow
        };

        var created = _teachers.Create(teacher);
        return ServiceResult<Teacher>.Ok(created);
    }

    public ServiceResult<Teacher> Authenticate(string email, string password)
    {
        email = (email ?? string.Empty).Trim().ToLowerInvariant();
        password ??= string.Empty;

        var teacher = _teachers.GetByEmail(email);
        if (teacher == null || !VerifyPassword(password, teacher.PasswordHash))
            return ServiceResult<Teacher>.Fail("E-posta veya şifre hatalı.");

        return ServiceResult<Teacher>.Ok(teacher);
    }

    public Teacher? GetById(int teacherId) => _teachers.GetById(teacherId);

    private static string HashPassword(string password)
    {
        byte[] salt = RandomNumberGenerator.GetBytes(SaltSize);
        byte[] key = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, HashAlgorithmName.SHA256, KeySize);
        return $"v1.{Iterations}.{Convert.ToBase64String(salt)}.{Convert.ToBase64String(key)}";
    }

    private static bool VerifyPassword(string password, string storedHash)
    {
        if (string.IsNullOrWhiteSpace(storedHash)) return false;
        var parts = storedHash.Split('.');
        if (parts.Length != 4 || parts[0] != "v1") return false;
        if (!int.TryParse(parts[1], out int iterations) || iterations < 10_000) return false;

        try
        {
            byte[] salt = Convert.FromBase64String(parts[2]);
            byte[] expectedKey = Convert.FromBase64String(parts[3]);
            byte[] actualKey = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, HashAlgorithmName.SHA256, expectedKey.Length);
            return CryptographicOperations.FixedTimeEquals(actualKey, expectedKey);
        }
        catch
        {
            return false;
        }
    }
}
