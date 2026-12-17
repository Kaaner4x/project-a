using ProjectA.Domain.Entities;
using ProjectA.Services.DTOs;

namespace ProjectA.Services.Abstractions;

public sealed class TeacherVerificationResultDto
{
    public Teacher Teacher { get; init; } = new();
    public bool SentViaSmtp { get; init; }
    public string? DevVerificationCode { get; init; }
}

public sealed class TeacherLoginStepResultDto
{
    public Teacher Teacher { get; init; } = new();
    public bool RequiresEmailVerification { get; init; }
    public bool RequiresLoginCode { get; init; }
    public bool SentViaSmtp { get; init; }
    public string? DevCode { get; init; }
}

public interface ITeacherAuthService
{
    Task<ServiceResult<TeacherVerificationResultDto>> RegisterAsync(string fullName, string email, string password);
    ServiceResult<Teacher> Authenticate(string email, string password, out bool requiresVerification);
    Task<ServiceResult<TeacherLoginStepResultDto>> BeginLoginAsync(string email, string password);
    ServiceResult<Teacher> VerifyLoginCode(string email, string code);
    Task<ServiceResult<TeacherVerificationResultDto>> ResendLoginCodeAsync(string email);
    ServiceResult<Teacher> VerifyEmail(string email, string code);
    Task<ServiceResult<TeacherVerificationResultDto>> ResendVerificationCodeAsync(string email);
    ServiceResult<Teacher> UpdateProfile(int teacherId, string fullName);
    ServiceResult<bool> ToggleRequireLoginCode(int teacherId, string currentPassword, bool requireLoginCode);
    ServiceResult<Teacher> ChangePassword(int teacherId, string currentPassword, string newPassword);
    Task<ServiceResult<TeacherVerificationResultDto>> RequestEmailChangeAsync(int teacherId, string currentPassword, string newEmail);
    ServiceResult<Teacher> ConfirmEmailChange(int teacherId, string code);
    void CancelPendingEmailChange(int teacherId);
    ServiceResult<string> SignOutAllDevices(int teacherId);
    ServiceResult<bool> DeleteAccount(int teacherId, string currentPassword);
    Task<ServiceResult<TeacherVerificationResultDto?>> RequestPasswordResetAsync(string email);
    ServiceResult<bool> CompletePasswordReset(string email, string code, string newPassword);
    Teacher EnsureVerifiedTeacher(string fullName, string email, string password, bool requireLoginCode = false, string role = "Teacher", bool syncPasswordAndRole = false);
    Teacher? GetById(int teacherId);
}
