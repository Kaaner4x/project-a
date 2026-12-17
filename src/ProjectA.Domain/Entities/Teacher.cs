namespace ProjectA.Domain.Entities;

public sealed class Teacher
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public bool EmailVerified { get; set; }
    public string Role { get; set; } = "Teacher";
    public string VerificationCodeHash { get; set; } = string.Empty;
    public DateTime? VerificationExpiresAtUtc { get; set; }
    public bool RequireLoginCode { get; set; } = false;
    public string SecurityStamp { get; set; } = string.Empty;
    public DateTime? LastLoginAtUtc { get; set; }
    public string LoginCodeHash { get; set; } = string.Empty;
    public DateTime? LoginCodeExpiresAtUtc { get; set; }
    public string PendingEmail { get; set; } = string.Empty;
    public string PendingEmailCodeHash { get; set; } = string.Empty;
    public DateTime? PendingEmailExpiresAtUtc { get; set; }
    public string ResetCodeHash { get; set; } = string.Empty;
    public DateTime? ResetCodeExpiresAtUtc { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
