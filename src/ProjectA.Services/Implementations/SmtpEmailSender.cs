using System.Net;
using System.Net.Http.Headers;
using System.Net.Mail;
using System.Text;
using System.Text.Json;
using ProjectA.Services.Abstractions;

namespace ProjectA.Services.Implementations;

public sealed class SmtpEmailSender : IEmailSender
{
    private static readonly HttpClient SharedHttp = new() { Timeout = TimeSpan.FromSeconds(15) };

    private readonly string _webhookUrl;
    private readonly string _webhookSecret;
    private readonly string _brevoApiKey;
    private readonly string _resendApiKey;
    private readonly string _host;
    private readonly int _port;
    private readonly string _user;
    private readonly string _pass;
    private readonly string _from;
    private readonly bool _enableSsl;
    private readonly bool? _isProductionOverride;

    public SmtpEmailSender(
        string? host = null,
        int? port = null,
        string? user = null,
        string? pass = null,
        string? from = null,
        bool? enableSsl = null,
        string? brevoApiKey = null,
        string? resendApiKey = null,
        string? webhookUrl = null,
        string? webhookSecret = null,
        bool? isProduction = null)
    {
        _isProductionOverride = isProduction;
        _webhookUrl = (webhookUrl ?? Environment.GetEnvironmentVariable("EMAIL_WEBHOOK_URL") ?? string.Empty).Trim();
        _webhookSecret = (webhookSecret ?? Environment.GetEnvironmentVariable("EMAIL_WEBHOOK_SECRET") ?? string.Empty).Trim();
        _brevoApiKey = (brevoApiKey ?? Environment.GetEnvironmentVariable("BREVO_API_KEY") ?? string.Empty).Trim();
        _resendApiKey = (resendApiKey ?? Environment.GetEnvironmentVariable("RESEND_API_KEY") ?? string.Empty).Trim();
        _host = (host ?? Environment.GetEnvironmentVariable("SMTP_HOST") ?? string.Empty).Trim();
        _port = port ?? (int.TryParse(Environment.GetEnvironmentVariable("SMTP_PORT"), out var p) ? p : 587);
        _user = (user ?? Environment.GetEnvironmentVariable("SMTP_USER") ?? string.Empty).Trim();
        string rawPass = pass ?? Environment.GetEnvironmentVariable("SMTP_PASS") ?? string.Empty;
        _pass = _host.Contains("gmail.com", StringComparison.OrdinalIgnoreCase)
            ? rawPass.Replace(" ", string.Empty).Trim()
            : rawPass.Trim();
        _from = (from
            ?? Environment.GetEnvironmentVariable("EMAIL_FROM")
            ?? Environment.GetEnvironmentVariable("SMTP_FROM")
            ?? _user).Trim();
        _enableSsl = enableSsl ?? !string.Equals(Environment.GetEnvironmentVariable("SMTP_SSL"), "false", StringComparison.OrdinalIgnoreCase);
    }

    private bool HasWebhook => !string.IsNullOrWhiteSpace(_webhookUrl);
    private bool HasBrevo => !string.IsNullOrWhiteSpace(_brevoApiKey) && !string.IsNullOrWhiteSpace(_from);
    private bool HasResend => !string.IsNullOrWhiteSpace(_resendApiKey) && !string.IsNullOrWhiteSpace(_from);
    private bool HasSmtp => !string.IsNullOrWhiteSpace(_host) && !string.IsNullOrWhiteSpace(_from);

    public bool IsSmtpConfigured => HasWebhook || HasBrevo || HasResend || HasSmtp;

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

        string body = $"""
            Merhaba {teacherName},

            Püskül Akademi {actionText}:

                {code}

            Bu kod {lifetimeMin} dakika boyunca geçerlidir.
            Eğer bu işlemi siz başlatmadıysanız bu e-postayı yok sayabilir ve şifrenizi güncelleyebilirsiniz.

            — Püskül Akademi
            """;

        if (!IsSmtpConfigured)
        {
            string env = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT")
                ?? Environment.GetEnvironmentVariable("DOTNET_ENVIRONMENT")
                ?? string.Empty;
            bool isProd = _isProductionOverride
                ?? string.Equals(env, "Production", StringComparison.OrdinalIgnoreCase);
            if (isProd)
            {
                Console.Error.WriteLine($"[EMAIL] E-posta sağlayıcısı yapılandırılmadı; üretim ortamında {tag} kodu gönderilemedi.");
                return false;
            }
            if (string.Equals(env, "Development", StringComparison.OrdinalIgnoreCase))
            {
                Console.WriteLine($"[PÜSKÜL DEV {tag}] {toEmail} ({teacherName}) -> Kod: {code}");
            }
            return true;
        }

        if (HasWebhook)
            return await SendViaWebhookAsync(toEmail, subject, body);

        if (HasBrevo)
            return await SendViaBrevoApiAsync(toEmail, teacherName, subject, body);

        if (HasResend)
            return await SendViaResendApiAsync(toEmail, subject, body);

        return await SendViaSmtpAsync(toEmail, subject, body);
    }

    private async Task<bool> SendViaWebhookAsync(string toEmail, string subject, string textBody)
    {
        try
        {
            var payload = new
            {
                secret = _webhookSecret,
                to = toEmail,
                subject,
                body = textBody
            };

            using var req = new HttpRequestMessage(HttpMethod.Post, _webhookUrl)
            {
                Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json")
            };
            using var res = await SharedHttp.SendAsync(req);
            string resText = await res.Content.ReadAsStringAsync();

            if (res.IsSuccessStatusCode && !resText.Contains("\"ok\":false", StringComparison.OrdinalIgnoreCase))
                return true;

            Console.Error.WriteLine($"[EMAIL WEBHOOK HATASI] {(int)res.StatusCode}: {resText}");
            return false;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"[EMAIL WEBHOOK HATASI] {toEmail}: {ex.Message}");
            return false;
        }
    }

    private async Task<bool> SendViaBrevoApiAsync(string toEmail, string teacherName, string subject, string textBody)
    {
        try
        {
            using var req = new HttpRequestMessage(HttpMethod.Post, "https://api.brevo.com/v3/smtp/email");
            req.Headers.Add("api-key", _brevoApiKey);
            req.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));

            var payload = new
            {
                sender = new { name = "Püskül Akademi", email = _from },
                to = new[] { new { email = toEmail, name = teacherName } },
                subject,
                textContent = textBody
            };

            req.Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
            using var res = await SharedHttp.SendAsync(req);
            if (res.IsSuccessStatusCode) return true;

            string errBody = await res.Content.ReadAsStringAsync();
            Console.Error.WriteLine($"[BREVO API HATASI] {(int)res.StatusCode}: {errBody}");
            return false;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"[BREVO API HATASI] {toEmail}: {ex.Message}");
            return false;
        }
    }

    private async Task<bool> SendViaResendApiAsync(string toEmail, string subject, string textBody)
    {
        try
        {
            using var req = new HttpRequestMessage(HttpMethod.Post, "https://api.resend.com/emails");
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _resendApiKey);
            req.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));

            var payload = new
            {
                from = $"Püskül Akademi <{_from}>",
                to = new[] { toEmail },
                subject,
                text = textBody
            };

            req.Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
            using var res = await SharedHttp.SendAsync(req);
            if (res.IsSuccessStatusCode) return true;

            string errBody = await res.Content.ReadAsStringAsync();
            Console.Error.WriteLine($"[RESEND API HATASI] {(int)res.StatusCode}: {errBody}");
            return false;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"[RESEND API HATASI] {toEmail}: {ex.Message}");
            return false;
        }
    }

    private async Task<bool> SendViaSmtpAsync(string toEmail, string subject, string textBody)
    {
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
                From = new MailAddress(_from, "Püskül Akademi"),
                Subject = subject,
                IsBodyHtml = false,
                Body = textBody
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
