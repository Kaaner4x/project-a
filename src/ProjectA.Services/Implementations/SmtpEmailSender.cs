using System.Net;
using System.Net.Mail;
using ProjectA.Services.Abstractions;

namespace ProjectA.Services.Implementations;

/// <summary>
/// Sends 6-digit teacher security/verification codes via SMTP (configured via SMTP_* env vars).
/// When SMTP_HOST is not set (e.g., local development), logs the code to console so testing works offline.
/// </summary>
public sealed class SmtpEmailSender : IEmailSender
{
    private readonly string _host;
    private readonly int _port;
    private readonly string _user;
    private readonly string _pass;
    private readonly string _from;
    private readonly bool _enableSsl;

    public SmtpEmailSender(
        string? host = null,
        int? port = null,
        string? user = null,
        string? pass = null,
        string? from = null,
        bool? enableSsl = null)
    {
        _host = (host ?? Environment.GetEnvironmentVariable("SMTP_HOST") ?? string.Empty).Trim();
        _port = port ?? (int.TryParse(Environment.GetEnvironmentVariable("SMTP_PORT"), out var p) ? p : 587);
        _user = (user ?? Environment.GetEnvironmentVariable("SMTP_USER") ?? string.Empty).Trim();
        _pass = pass ?? Environment.GetEnvironmentVariable("SMTP_PASS") ?? string.Empty;
        _from = (from ?? Environment.GetEnvironmentVariable("SMTP_FROM") ?? _user).Trim();
        _enableSsl = enableSsl ?? !string.Equals(Environment.GetEnvironmentVariable("SMTP_SSL"), "false", StringComparison.OrdinalIgnoreCase);
    }

    public bool IsSmtpConfigured => !string.IsNullOrWhiteSpace(_host) && !string.IsNullOrWhiteSpace(_from);

    public Task<bool> SendVerificationCodeAsync(string toEmail, string teacherName, string code) =>
        SendSecurityCodeAsync(toEmail, teacherName, code, EmailCodePurpose.Registration);

    public async Task<bool> SendSecurityCodeAsync(string toEmail, string teacherName, string code, EmailCodePurpose purpose)
    {
        var (tag, subject, actionText, lifetimeMin) = purpose switch
        {
            EmailCodePurpose.Login2Fa => (
                "GİRİŞ 2FA",
                $"Püskül Giriş Doğrulama Kodunuz: {code}",
                "eğitmen hesabınıza giriş yapmak için 6 haneli tek kullanımlık kodunuz",
                10),
            EmailCodePurpose.EmailChange => (
                "E-POSTA DEĞİŞİKLİĞİ",
                $"Püskül Yeni E-Posta Doğrulama Kodunuz: {code}",
                "yeni e-posta adresinizi onaylamak için 6 haneli doğrulama kodunuz",
                15),
            EmailCodePurpose.PasswordReset => (
                "ŞİFRE SIFIRLAMA",
                $"Püskül Şifre Sıfırlama Kodunuz: {code}",
                "şifrenizi sıfırlamak için 6 haneli güvenlik kodunuz",
                15),
            _ => (
                "E-POSTA DOĞRULAMA",
                $"Püskül Öğretmen Doğrulama Kodunuz: {code}",
                "eğitmen hesabınızı doğrulamak için 6 haneli kodunuz",
                15)
        };

        if (!IsSmtpConfigured)
        {
            Console.WriteLine($"[PÜSKÜL {tag}] {toEmail} ({teacherName}) -> Kod: {code}");
            return true;
        }

        try
        {
            using var client = new SmtpClient(_host, _port)
            {
                EnableSsl = _enableSsl,
                Timeout = 10_000,
                DeliveryMethod = SmtpDeliveryMethod.Network
            };

            if (!string.IsNullOrWhiteSpace(_user))
            {
                client.Credentials = new NetworkCredential(_user, _pass);
            }

            using var message = new MailMessage
            {
                From = new MailAddress(_from, "Püskül Python Akademi"),
                Subject = subject,
                IsBodyHtml = false,
                Body = $"""
                    Merhaba {teacherName},

                    Püskül Python Akademi {actionText}:

                        {code}

                    Bu kod {lifetimeMin} dakika boyunca geçerlidir.
                    Eğer bu işlemi siz başlatmadıysanız bu e-postayı yok sayabilir ve şifrenizi güncelleyebilirsiniz.

                    — Püskül Python Akademi
                    """
            };
            message.To.Add(toEmail);

            await client.SendMailAsync(message);
            return true;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"[SMTP HATASI] {toEmail} adresine kod gönderilemedi: {ex.Message}");
            return false;
        }
    }
}
