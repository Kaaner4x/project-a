using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using ProjectA.Services.Abstractions;
using ProjectA.Services.DTOs;

namespace ProjectA.Web.Controllers;

public sealed class TeacherController : Controller
{
    private readonly ITeacherAuthService _authService;
    private readonly IClassroomService _classroomService;
    private readonly IClassroomAnalyticsService _analyticsService;
    private readonly IReportExportService _exportService;

    public TeacherController(
        ITeacherAuthService authService,
        IClassroomService classroomService,
        IClassroomAnalyticsService analyticsService,
        IReportExportService exportService)
    {
        _authService = authService;
        _classroomService = classroomService;
        _analyticsService = analyticsService;
        _exportService = exportService;
    }

    private int GetTeacherId()
    {
        var raw = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(raw, out var id) ? id : 0;
    }

    [HttpGet("/Ogretmen")]
    [HttpGet("/Ogretmen/Giris")]
    public IActionResult Login()
    {
        if (User.Identity?.IsAuthenticated == true)
            return RedirectToAction(nameof(Dashboard));
        return View();
    }

    [EnableRateLimiting("auth")]
    [HttpPost("/Ogretmen/Giris")]
    public async Task<IActionResult> Login(string email, string password)
    {
        var result = _authService.Authenticate(email, password);
        if (!result.Success || result.Data == null)
        {
            ViewData["Error"] = result.ErrorMessage;
            ViewData["Email"] = email;
            return View();
        }

        await SignInTeacherAsync(result.Data.Id, result.Data.FullName, result.Data.Email);
        return RedirectToAction(nameof(Dashboard));
    }

    [HttpGet("/Ogretmen/Kayit")]
    public IActionResult Register()
    {
        if (User.Identity?.IsAuthenticated == true)
            return RedirectToAction(nameof(Dashboard));
        return View();
    }

    [EnableRateLimiting("auth")]
    [HttpPost("/Ogretmen/Kayit")]
    public async Task<IActionResult> Register(string fullName, string email, string password, bool kvkkConsent = false)
    {
        if (!kvkkConsent)
        {
            ViewData["Error"] = "Kayıt olmak için KVKK Aydınlatma Metni ve okul/veli bilgilendirme onayını işaretlemelisiniz.";
            ViewData["FullName"] = fullName;
            ViewData["Email"] = email;
            return View();
        }

        var result = _authService.Register(fullName, email, password);
        if (!result.Success || result.Data == null)
        {
            ViewData["Error"] = result.ErrorMessage;
            ViewData["FullName"] = fullName;
            ViewData["Email"] = email;
            return View();
        }

        await SignInTeacherAsync(result.Data.Id, result.Data.FullName, result.Data.Email);
        return RedirectToAction(nameof(Dashboard));
    }

    [Authorize]
    [HttpPost("/Ogretmen/Cikis")]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return RedirectToAction(nameof(Login));
    }

    [Authorize]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    [HttpGet("/Ogretmen/Panel")]
    public IActionResult Dashboard()
    {
        int teacherId = GetTeacherId();
        var classrooms = _classroomService.GetTeacherClassrooms(teacherId);
        var reports = classrooms
            .Select(c => _analyticsService.BuildClassroomReport(c.Id, teacherId))
            .Where(r => r != null)
            .ToList();

        ViewData["TeacherName"] = User.Identity?.Name ?? "Eğitmen";
        return View(reports);
    }

    [Authorize]
    [HttpPost("/Ogretmen/SinifOlustur")]
    public IActionResult CreateClassroom(string name, int maxUnlockedChapter = 3)
    {
        int teacherId = GetTeacherId();
        var res = _classroomService.CreateClassroom(teacherId, name, maxUnlockedChapter);
        if (!res.Success)
        {
            TempData["PanelError"] = res.ErrorMessage;
            return RedirectToAction(nameof(Dashboard));
        }

        TempData["PanelSuccess"] = $"'{res.Data!.Name}' sınıfı oluşturuldu! Katılım Kodu: {res.Data.JoinCode}";
        return RedirectToAction(nameof(ClassroomDetail), new { id = res.Data.Id });
    }

    [Authorize]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    [HttpGet("/Ogretmen/Sinif/{id:int}")]
    public IActionResult ClassroomDetail(int id)
    {
        int teacherId = GetTeacherId();
        var report = _analyticsService.BuildClassroomReport(id, teacherId);
        if (report == null) return RedirectToAction(nameof(Dashboard));

        var baseUrl = $"{Request.Scheme}://{Request.Host}";
        ViewData["JoinUrl"] = $"{baseUrl}/Katil?kod={Uri.EscapeDataString(report.Classroom.JoinCode)}";
        return View(report);
    }

    [Authorize]
    [HttpPost("/Ogretmen/Sinif/{id:int}/Pacing")]
    public IActionResult UpdatePacing(int id, int maxUnlockedChapter)
    {
        int teacherId = GetTeacherId();
        bool ok = _classroomService.UpdatePacing(id, teacherId, maxUnlockedChapter);
        TempData[ok ? "PanelSuccess" : "PanelError"] = ok
            ? "Sınıfın açık bölüm sınırı güncellendi!"
            : "Bölüm sınırı güncellenemedi.";
        return RedirectToAction(nameof(ClassroomDetail), new { id });
    }

    [Authorize]
    [HttpPost("/Ogretmen/Sinif/{id:int}/Ayarlar")]
    public IActionResult UpdateSettings(int id, [FromForm] ClassroomSettingsInputDto settings)
    {
        int teacherId = GetTeacherId();
        var result = _classroomService.UpdateSettings(id, teacherId, settings);
        if (result.Success)
            TempData["PanelSuccess"] = "Sınıf ayarları, duyuru ve ödev hedefi kaydedildi!";
        else
            TempData["PanelError"] = result.ErrorMessage;

        return RedirectToAction(nameof(ClassroomDetail), new { id });
    }

    [Authorize]
    [HttpPost("/Ogretmen/Sinif/{id:int}/KodYenile")]
    public IActionResult RegenerateJoinCode(int id)
    {
        var result = _classroomService.RegenerateJoinCode(id, GetTeacherId());
        if (result.Success)
            TempData["PanelSuccess"] = $"Sınıf katılım kodu yenilendi: {result.Data}";
        else
            TempData["PanelError"] = result.ErrorMessage;

        return RedirectToAction(nameof(ClassroomDetail), new { id });
    }

    [Authorize]
    [HttpPost("/Ogretmen/Sinif/{id:int}/Ogrenci/{studentId:int}/Sil")]
    public IActionResult RemoveStudent(int id, int studentId)
    {
        bool ok = _classroomService.RemoveStudent(id, studentId, GetTeacherId());
        TempData[ok ? "PanelSuccess" : "PanelError"] = ok
            ? "Öğrenci sınıftan çıkarıldı."
            : "Öğrenci çıkarılamadı.";
        return RedirectToAction(nameof(ClassroomDetail), new { id });
    }

    [Authorize]
    [HttpPost("/Ogretmen/Sinif/{id:int}/Ogrenci/{studentId:int}/Sifirla")]
    public IActionResult ResetStudentProgress(int id, int studentId)
    {
        bool ok = _classroomService.ResetStudentProgress(id, studentId, GetTeacherId());
        TempData[ok ? "PanelSuccess" : "PanelError"] = ok
            ? "Öğrencinin görev ilerlemesi sıfırlandı."
            : "İlerleme sıfırlanamadı.";
        return RedirectToAction(nameof(ClassroomDetail), new { id });
    }

    [Authorize]
    [HttpGet("/Ogretmen/Sinif/{id:int}/Live")]
    public IActionResult LiveClassroomStatus(int id)
    {
        var report = _analyticsService.BuildClassroomReport(id, GetTeacherId());
        if (report == null) return NotFound();

        return Ok(new
        {
            serverTimeUtc = DateTime.UtcNow,
            studentCount = report.StudentCount,
            onlineCount = report.OnlineStudentCount,
            avgProgress = report.AverageProgressPercent,
            totalCompleted = report.TotalCompletedTasks,
            targetCompletedCount = report.TargetCompletedStudentCount,
            students = report.Students.Select(s => new
            {
                id = s.StudentId,
                name = s.FullName,
                grade = s.GradeSection,
                completed = s.CompletedCount,
                progress = s.ProgressPercent,
                online = s.IsOnlineNow,
                lastTaskId = s.LastTaskId,
                needsAttention = s.NeedsAttention,
                attentionReason = s.AttentionReason,
                targetCompleted = s.TargetCompleted,
                targetDone = s.TargetDoneCount,
                targetTotal = s.TargetTotalCount,
                errors = s.TotalSyntaxErrors + s.TotalLogicErrors,
                hints = s.TotalHints,
                taskStatusMap = s.TaskStatusMap
            })
        });
    }

    [Authorize]
    [HttpGet("/Ogretmen/Ogrenci/{studentId:int}")]
    public IActionResult StudentDetail(int studentId)
    {
        var detail = _analyticsService.BuildStudentDetail(studentId, GetTeacherId());
        if (detail == null) return RedirectToAction(nameof(Dashboard));
        return View(detail);
    }

    [Authorize]
    [HttpGet("/Ogretmen/Sinif/{id:int}/Sertifikalar")]
    public IActionResult BulkCertificates(int id)
    {
        var certs = _analyticsService.BuildBulkCertificates(id, GetTeacherId());
        if (certs == null) return RedirectToAction(nameof(Dashboard));
        ViewData["ClassroomId"] = id;
        return View(certs);
    }

    [Authorize]
    [HttpGet("/Ogretmen/Sinif/{id:int}/Rozetler")]
    public IActionResult Leaderboard(int id)
    {
        var badges = _analyticsService.BuildClassroomBadges(id, GetTeacherId());
        if (badges == null) return RedirectToAction(nameof(Dashboard));
        return View(badges);
    }

    [Authorize]
    [HttpPost("/Ogretmen/Sinif/{id:int}/Sil")]
    public IActionResult DeleteClassroom(int id)
    {
        int teacherId = GetTeacherId();
        bool ok = _classroomService.DeleteClassroom(id, teacherId);
        TempData[ok ? "PanelSuccess" : "PanelError"] = ok
            ? "Sınıf başarıyla silindi."
            : "Sınıf silinemedi veya yetkiniz yok.";
        return RedirectToAction(nameof(Dashboard));
    }

    [Authorize]
    [HttpGet("/Ogretmen/Sinif/{id:int}/ExportCsv")]
    public IActionResult ExportCsv(int id)
    {
        var report = _analyticsService.BuildClassroomReport(id, GetTeacherId());
        if (report == null) return NotFound();

        var bytes = _exportService.ExportClassroomCsv(report);
        string safeCode = report.Classroom.JoinCode.ToLowerInvariant();
        return File(bytes, "text/csv; charset=utf-8", $"puskul-sinif-{safeCode}.csv");
    }

    [Authorize]
    [HttpGet("/Ogretmen/Sinif/{id:int}/ExportJson")]
    public IActionResult ExportJson(int id)
    {
        var report = _analyticsService.BuildClassroomReport(id, GetTeacherId());
        if (report == null) return NotFound();

        var bytes = _exportService.ExportClassroomJson(report);
        string safeCode = report.Classroom.JoinCode.ToLowerInvariant();
        return File(bytes, "application/json; charset=utf-8", $"puskul-sinif-{safeCode}.json");
    }

    [Authorize]
    [HttpGet("/Ogretmen/Sinif/{id:int}/Rapor")]
    public IActionResult PrintableReport(int id)
    {
        var report = _analyticsService.BuildClassroomReport(id, GetTeacherId());
        if (report == null) return RedirectToAction(nameof(Dashboard));
        return View(report);
    }

    [Authorize]
    [HttpGet("/Ogretmen/Ogrenci/{studentId:int}/Sertifika")]
    public IActionResult Certificate(int studentId)
    {
        var cert = _analyticsService.BuildStudentCertificate(studentId, GetTeacherId());
        if (cert == null) return RedirectToAction(nameof(Dashboard));
        return View(cert);
    }

    private async Task SignInTeacherAsync(int teacherId, string fullName, string email)
    {
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, teacherId.ToString()),
            new(ClaimTypes.Name, fullName),
            new(ClaimTypes.Email, email)
        };
        var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            new ClaimsPrincipal(identity),
            new AuthenticationProperties { IsPersistent = true });
    }
}
