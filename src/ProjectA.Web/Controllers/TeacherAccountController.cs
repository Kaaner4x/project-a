using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using ProjectA.Domain.Entities;
using ProjectA.Services.Abstractions;

namespace ProjectA.Web.Controllers;

public sealed class TeacherAccountController : Controller
{
    private readonly ITeacherAuthService _authService;
    private readonly IWebHostEnvironment _env;

    public TeacherAccountController(ITeacherAuthService authService, IWebHostEnvironment env)
    {
        _authService = authService;
        _env = env;
    }

    private int GetTeacherId()
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(raw, out var id) ? id : 0;
    }

    [Authorize]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    [HttpGet("/Ogretmen/Ayarlar")]
    public IActionResult Settings()
    {
        var teacher = _authService.GetById(GetTeacherId());
        if (teacher == null) return Redirect("/Ogretmen/Giris");
        return View("~/Views/Teacher/Settings.cshtml", teacher);
    }

    [Authorize]
    [HttpPost("/Ogretmen/Ayarlar/Profil")]
    public async Task<IActionResult> UpdateProfile(string fullName)
    {
        var res = _authService.UpdateProfile(GetTeacherId(), fullName);
        if (!res.Success || res.Data == null)
        {
            TempData["SettingsError"] = res.ErrorMessage;
            return RedirectToAction(nameof(Settings));
        }

        await RefreshSignInAsync(res.Data);
        TempData["SettingsSuccess"] = "Ad soyad bilginiz güncellendi.";
        return RedirectToAction(nameof(Settings));
    }

    [Authorize]
    [EnableRateLimiting("auth")]
    [HttpPost("/Ogretmen/Ayarlar/GirisDogrulama")]
    public IActionResult ToggleLoginCode(string currentPassword, bool requireLoginCode)
    {
        var res = _authService.ToggleRequireLoginCode(GetTeacherId(), currentPassword, requireLoginCode);
        if (!res.Success)
        {
            TempData["SettingsError"] = res.ErrorMessage;
        }
        else
        {
            TempData["SettingsSuccess"] = requireLoginCode
                ? "Girişte 6 haneli e-posta doğrulama kodu etkinleştirildi."
                : "Girişte 6 haneli e-posta doğrulama kodu kapatıldı.";
        }
        return RedirectToAction(nameof(Settings));
    }

    [Authorize]
    [EnableRateLimiting("auth")]
    [HttpPost("/Ogretmen/Ayarlar/Sifre")]
    public async Task<IActionResult> ChangePassword(string currentPassword, string newPassword, string confirmPassword)
    {
        if (!string.Equals(newPassword, confirmPassword, StringComparison.Ordinal))
        {
            TempData["SettingsError"] = "Yeni şifre ve şifre tekrarı birbiriyle eşleşmiyor.";
            return RedirectToAction(nameof(Settings));
        }

        var res = _authService.ChangePassword(GetTeacherId(), currentPassword, newPassword);
        if (!res.Success || res.Data == null)
        {
            TempData["SettingsError"] = res.ErrorMessage;
            return RedirectToAction(nameof(Settings));
        }

        await RefreshSignInAsync(res.Data);
        TempData["SettingsSuccess"] = "Şifreniz güncellendi ve diğer cihazlardaki oturumlar sonlandırıldı.";
        return RedirectToAction(nameof(Settings));
    }

    [Authorize]
    [EnableRateLimiting("auth")]
    [HttpPost("/Ogretmen/Ayarlar/EpostaIstegi")]
    public async Task<IActionResult> RequestEmailChange(string currentPassword, string newEmail)
    {
        var res = await _authService.RequestEmailChangeAsync(GetTeacherId(), currentPassword, newEmail);
        if (!res.Success || res.Data == null)
        {
            TempData["SettingsError"] = res.ErrorMessage;
            return RedirectToAction(nameof(Settings));
        }

        TempData["SettingsSuccess"] = res.Data.SentViaSmtp
            ? $"Yeni e-posta adresinize ({res.Data.Teacher.PendingEmail}) 6 haneli onay kodu gönderildi."
            : $"Yeni e-posta adresi ({res.Data.Teacher.PendingEmail}) için 6 haneli onay kodu oluşturuldu.";
        if (_env.IsDevelopment() && !string.IsNullOrEmpty(res.Data.DevVerificationCode))
        {
            TempData["DevEmailChangeCode"] = res.Data.DevVerificationCode;
        }
        return RedirectToAction(nameof(Settings));
    }

    [Authorize]
    [EnableRateLimiting("auth")]
    [HttpPost("/Ogretmen/Ayarlar/EpostaOnayla")]
    public async Task<IActionResult> ConfirmEmailChange(string code)
    {
        var res = _authService.ConfirmEmailChange(GetTeacherId(), code);
        if (!res.Success || res.Data == null)
        {
            TempData["SettingsError"] = res.ErrorMessage;
            return RedirectToAction(nameof(Settings));
        }

        await RefreshSignInAsync(res.Data);
        TempData["SettingsSuccess"] = $"E-posta adresiniz '{res.Data.Email}' olarak güncellendi.";
        return RedirectToAction(nameof(Settings));
    }

    [Authorize]
    [HttpPost("/Ogretmen/Ayarlar/EpostaIptal")]
    public IActionResult CancelEmailChange()
    {
        _authService.CancelPendingEmailChange(GetTeacherId());
        TempData["SettingsSuccess"] = "Bekleyen e-posta değişikliği iptal edildi.";
        return RedirectToAction(nameof(Settings));
    }

    [Authorize]
    [HttpPost("/Ogretmen/TumCihazlardanCikis")]
    public async Task<IActionResult> SignOutAllDevices()
    {
        _authService.SignOutAllDevices(GetTeacherId());
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        TempData["LoginInfo"] = "Tüm cihazlardaki oturumlarınız güvenli bir şekilde sonlandırıldı.";
        return Redirect("/Ogretmen/Giris");
    }

    [Authorize]
    [EnableRateLimiting("auth")]
    [HttpPost("/Ogretmen/HesapSil")]
    public async Task<IActionResult> DeleteAccount(string currentPassword)
    {
        var res = _authService.DeleteAccount(GetTeacherId(), currentPassword);
        if (!res.Success)
        {
            TempData["SettingsError"] = res.ErrorMessage;
            return RedirectToAction(nameof(Settings));
        }

        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        TempData["LoginInfo"] = "Eğitmen hesabınız ve bağlı tüm sınıf/öğrenci verileri KVKK kapsamında kalıcı olarak silindi.";
        return Redirect("/Ogretmen/Giris");
    }

    [HttpGet("/Ogretmen/SifremiUnuttum")]
    public IActionResult ForgotPassword()
    {
        if (User.Identity?.IsAuthenticated == true)
            return Redirect("/Ogretmen/Panel");
        return View("~/Views/Teacher/ForgotPassword.cshtml");
    }

    [EnableRateLimiting("auth")]
    [HttpPost("/Ogretmen/SifremiUnuttum")]
    public async Task<IActionResult> ForgotPassword(string email)
    {
        var res = await _authService.RequestPasswordResetAsync(email);
        if (!res.Success)
        {
            ViewData["Error"] = res.ErrorMessage;
            ViewData["Email"] = email;
            return View("~/Views/Teacher/ForgotPassword.cshtml");
        }

        TempData["ResetInfo"] = "Eğer bu e-posta adresi sistemde kayıtlı ve doğrulanmışsa 6 haneli şifre sıfırlama kodu gönderildi.";
        if (_env.IsDevelopment() && res.Data != null && !string.IsNullOrEmpty(res.Data.DevVerificationCode))
        {
            TempData["DevResetCode"] = res.Data.DevVerificationCode;
        }
        return RedirectToAction(nameof(ResetPassword), new { email = (email ?? string.Empty).Trim().ToLowerInvariant() });
    }

    [HttpGet("/Ogretmen/SifreSifirla")]
    public IActionResult ResetPassword(string? email = null)
    {
        if (User.Identity?.IsAuthenticated == true)
            return Redirect("/Ogretmen/Panel");
        ViewData["Email"] = (email ?? string.Empty).Trim().ToLowerInvariant();
        return View("~/Views/Teacher/ResetPassword.cshtml");
    }

    [EnableRateLimiting("auth")]
    [HttpPost("/Ogretmen/SifreSifirla")]
    public IActionResult ResetPassword(string email, string code, string newPassword, string confirmPassword)
    {
        if (!string.Equals(newPassword, confirmPassword, StringComparison.Ordinal))
        {
            ViewData["Error"] = "Yeni şifre ve şifre tekrarı birbiriyle eşleşmiyor.";
            ViewData["Email"] = (email ?? string.Empty).Trim().ToLowerInvariant();
            return View("~/Views/Teacher/ResetPassword.cshtml");
        }

        var res = _authService.CompletePasswordReset(email, code, newPassword);
        if (!res.Success)
        {
            ViewData["Error"] = res.ErrorMessage;
            ViewData["Email"] = (email ?? string.Empty).Trim().ToLowerInvariant();
            return View("~/Views/Teacher/ResetPassword.cshtml");
        }

        TempData["LoginInfo"] = "Şifreniz başarıyla sıfırlandı. Yeni şifrenizle giriş yapabilirsiniz.";
        return Redirect("/Ogretmen/Giris");
    }

    private async Task RefreshSignInAsync(Teacher teacher)
    {
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, teacher.Id.ToString()),
            new(ClaimTypes.Name, teacher.FullName),
            new(ClaimTypes.Email, teacher.Email),
            new("SecurityStamp", teacher.SecurityStamp ?? string.Empty)
        };
        var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            new ClaimsPrincipal(identity),
            new AuthenticationProperties { IsPersistent = true });
    }
}
