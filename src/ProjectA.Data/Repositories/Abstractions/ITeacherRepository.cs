using ProjectA.Domain.Entities;

namespace ProjectA.Data.Repositories.Abstractions;

public interface ITeacherRepository
{
    Teacher? GetByEmail(string email);
    Teacher? GetById(int id);
    Teacher? GetFirstAdmin();
    Teacher Create(Teacher teacher);
    void UpdateRole(int teacherId, string role);
    void SetVerificationCode(int teacherId, string codeHash, DateTime expiresAtUtc);
    void MarkEmailVerified(int teacherId);
    void SetLoginCode(int teacherId, string codeHash, DateTime expiresAtUtc);
    void ClearLoginCodeAndTouchLastLogin(int teacherId, DateTime utcNow);
    void TouchLastLogin(int teacherId, DateTime utcNow);
    void UpdateProfile(int teacherId, string fullName);
    void UpdateRequireLoginCode(int teacherId, bool requireLoginCode);
    void UpdatePasswordAndRotateStamp(int teacherId, string newPasswordHash, string newSecurityStamp);
    void RotateSecurityStamp(int teacherId, string newSecurityStamp);
    void SetPendingEmail(int teacherId, string pendingEmail, string codeHash, DateTime expiresAtUtc);
    void ConfirmPendingEmail(int teacherId, string newEmail, string newSecurityStamp);
    void ClearPendingEmail(int teacherId);
    void SetResetCode(int teacherId, string codeHash, DateTime expiresAtUtc);
    void CompletePasswordReset(int teacherId, string newPasswordHash, string newSecurityStamp);
    bool Delete(int teacherId);
}
