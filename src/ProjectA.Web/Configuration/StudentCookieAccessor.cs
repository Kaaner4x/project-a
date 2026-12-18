using Microsoft.AspNetCore.DataProtection;

namespace ProjectA.Web.Configuration;

public sealed class StudentCookieAccessor : IStudentCookieAccessor
{
    public const string StudentCookieName = "puskul_student_session";
    public const string GuestProgressCookieName = "puskul_academy_progress";

    private readonly IDataProtector _studentProtector;
    private readonly IDataProtector _progressProtector;
    private readonly bool _isDevelopment;

    public StudentCookieAccessor(
        IDataProtectionProvider dataProtectionProvider,
        IWebHostEnvironment? environment = null)
    {
        _studentProtector = dataProtectionProvider.CreateProtector("Puskul.StudentSession.v1");
        _progressProtector = dataProtectionProvider.CreateProtector("Puskul.AcademyProgress.v1");
        _isDevelopment = environment?.IsDevelopment() ?? true;
    }

    public int? ReadSignedStudentId(HttpRequest? request)
    {
        if (request?.Cookies == null) return null;
        if (!request.Cookies.TryGetValue(StudentCookieName, out var raw) || string.IsNullOrWhiteSpace(raw))
            return null;

        try
        {
            var plain = _studentProtector.Unprotect(raw);
            return int.TryParse(plain, out var id) ? id : null;
        }
        catch
        {
            return null;
        }
    }

    public void WriteSignedStudentId(HttpContext context, int studentId)
    {
        var protectedVal = _studentProtector.Protect(studentId.ToString());
        context.Response.Cookies.Append(StudentCookieName, protectedVal, new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Lax,
            Secure = context.Request.IsHttps || !_isDevelopment,
            IsEssential = true,
            Expires = DateTimeOffset.UtcNow.AddDays(30)
        });
    }

    public void ClearStudentCookie(HttpResponse response)
    {
        response.Cookies.Delete(StudentCookieName);
    }

    public int ReadSignedGuestMaxCompleted(HttpRequest? request)
    {
        if (request?.Cookies == null) return 0;
        if (!request.Cookies.TryGetValue(GuestProgressCookieName, out var raw) || string.IsNullOrWhiteSpace(raw))
            return 0;

        try
        {
            var plain = _progressProtector.Unprotect(raw);
            return int.TryParse(plain, out var maxId) && maxId >= 0 ? maxId : 0;
        }
        catch
        {
            return 0;
        }
    }

    public void WriteSignedGuestMaxCompleted(HttpContext context, int maxCompleted)
    {
        string signed = _progressProtector.Protect(maxCompleted.ToString());
        context.Response.Cookies.Append(GuestProgressCookieName, signed, new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Lax,
            Secure = context.Request.IsHttps || !_isDevelopment,
            IsEssential = true,
            Expires = DateTimeOffset.UtcNow.AddDays(30)
        });
    }
}
