using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using ProjectA.Domain.Entities;
using ProjectA.Services.Abstractions;

namespace ProjectA.Web.Controllers;

public sealed class AdminController : Controller
{
    private readonly ITeacherAuthService _authService;
    private readonly IResearchAnalyticsService _researchService;
    private readonly IExcelExportService _excelService;

    public AdminController(
        ITeacherAuthService authService,
        IResearchAnalyticsService researchService,
        IExcelExportService excelService)
    {
        _authService = authService;
        _researchService = researchService;
        _excelService = excelService;
    }

    [HttpGet("/Admin")]
    [HttpGet("/Admin/Giris")]
    public IActionResult Login()
    {
        if (User.Identity?.IsAuthenticated == true)
            return RedirectToAction(nameof(Dashboard));
        return View();
    }

    [EnableRateLimiting("auth")]
    [HttpPost("/Admin/Giris")]
    public async Task<IActionResult> Login(string username, string password)
    {
        string raw = (username ?? string.Empty).Trim().ToLowerInvariant();
        string lookupEmail = raw.Contains('@') ? raw : $"{raw}@puskul.local";

        var auth = _authService.Authenticate(lookupEmail, password, out _);
        if (!auth.Success || auth.Data == null)
        {
            ViewData["Error"] = "Kullanıcı adı veya şifre hatalı.";
            ViewData["Username"] = username;
            return View();
        }

        await SignInAdminAsync(auth.Data);
        return RedirectToAction(nameof(Dashboard));
    }

    [Authorize]
    [HttpPost("/Admin/Cikis")]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return RedirectToAction(nameof(Login));
    }

    [Authorize]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    [HttpGet("/Admin/Panel")]
    public IActionResult Dashboard()
    {
        var dashboard = _researchService.BuildResearchDashboard();
        ViewData["AdminName"] = User.Identity?.Name ?? "Admin";
        return View(dashboard);
    }

    [Authorize]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    [HttpGet("/Admin/Ogrenci/{studentId:int}")]
    public IActionResult StudentDetail(int studentId)
    {
        var detail = _researchService.BuildStudentComparativeDetail(studentId);
        if (detail == null) return RedirectToAction(nameof(Dashboard));
        return View(detail);
    }

    [Authorize]
    [HttpGet("/Admin/ExportExcel")]
    public IActionResult ExportExcel()
    {
        var dashboard = _researchService.BuildResearchDashboard();
        byte[] bytes = _excelService.ExportResearchWorkbook(dashboard);
        string stamp = DateTime.UtcNow.ToString("yyyyMMdd-HHmm");
        return File(
            bytes,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            $"puskul-istatistik-{stamp}.xlsx");
    }

    [Authorize]
    [HttpPost("/Admin/Ogrenci/{studentId:int}/Sifirla")]
    public IActionResult ResetStudentProgress(int studentId)
    {
        bool ok = _researchService.ResetStudentProgress(studentId);
        TempData[ok ? "AdminSuccess" : "AdminError"] = ok
            ? "Öğrencinin görev ilerlemesi sıfırlandı."
            : "İlerleme sıfırlanamadı.";
        return RedirectToAction(nameof(Dashboard));
    }

    [Authorize]
    [HttpPost("/Admin/Ogrenci/{studentId:int}/Sil")]
    public IActionResult DeleteStudent(int studentId)
    {
        bool ok = _researchService.DeleteStudent(studentId);
        TempData[ok ? "AdminSuccess" : "AdminError"] = ok
            ? "Öğrenci kaydı silindi."
            : "Öğrenci silinemedi.";
        return RedirectToAction(nameof(Dashboard));
    }

    private async Task SignInAdminAsync(Teacher admin)
    {
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, admin.Id.ToString()),
            new(ClaimTypes.Name, admin.FullName),
            new(ClaimTypes.Email, admin.Email),
            new("SecurityStamp", admin.SecurityStamp ?? string.Empty)
        };
        var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            new ClaimsPrincipal(identity),
            new AuthenticationProperties { IsPersistent = true });
    }
}
