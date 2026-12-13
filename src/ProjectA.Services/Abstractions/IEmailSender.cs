namespace ProjectA.Services.Abstractions;

public enum EmailCodePurpose
{
    Registration = 0,
    Login2Fa = 1,
    EmailChange = 2,
    PasswordReset = 3
}

public interface IEmailSender
{
    bool IsSmtpConfigured { get; }
    Task<bool> SendVerificationCodeAsync(string toEmail, string teacherName, string code);
    Task<bool> SendSecurityCodeAsync(string toEmail, string teacherName, string code, EmailCodePurpose purpose);
}
