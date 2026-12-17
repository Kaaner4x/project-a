using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using ProjectA.Services.Abstractions;

namespace ProjectA.Web.Controllers;

public class AcademyController : Controller
{
    private const string StudentCookieName = "puskul_student_session";
    private const string GuestProgressCookieName = "puskul_academy_progress";
    private readonly ICurriculumService _curriculumService;
    private readonly IStudentSessionService? _studentService;
    private readonly IDataProtector? _studentProtector;
    private readonly IDataProtector? _progressProtector;

    public AcademyController(
        ICurriculumService curriculumService,
        IStudentSessionService? studentService = null,
        IDataProtectionProvider? dataProtectionProvider = null)
    {
        _curriculumService = curriculumService;
        _studentService = studentService;
        _studentProtector = dataProtectionProvider?.CreateProtector("Puskul.StudentSession.v1");
        _progressProtector = dataProtectionProvider?.CreateProtector("Puskul.AcademyProgress.v1");
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    [HttpGet("/Akademi")]
    [HttpGet("/Academy")]
    [HttpGet("/python-akademi")]
    public IActionResult Index()
    {
        var tasks = _curriculumService.GetAllTasks();
        ViewData["TotalTaskCount"] = _curriculumService.GetTotalTaskCount();
        ViewData["ServerMaxUnlocked"] = GetMaxUnlockedTaskIdForCurrentVisitor();
        return View(tasks);
    }

    [HttpGet("/Akademi/Gorev")]
    [HttpGet("/Academy/Task")]
    public IActionResult TaskRoot()
    {
        return RedirectToAction("Index");
    }

    [HttpGet("/Akademi/Gorev/{slug}")]
    [HttpGet("/Academy/Task/{slug}")]
    public IActionResult Task(string slug)
    {
        if (string.IsNullOrWhiteSpace(slug)
            || int.TryParse(slug, out _)
            || !System.Text.RegularExpressions.Regex.IsMatch(slug, @"^[a-z0-9-]+$"))
        {
            return RedirectToAction("Index");
        }

        if (Request?.Query != null && (
            Request.Query.ContainsKey("id") ||
            Request.Query.ContainsKey("taskId") ||
            Request.Query.ContainsKey("gorev")))
        {
            return RedirectToAction("Index");
        }

        var task = _curriculumService.GetTaskBySlug(slug);
        if (task == null)
        {
            return RedirectToAction("Index");
        }

        if (!IsTaskUnlockedForCurrentVisitor(task.Id))
        {
            return RedirectToAction("Index");
        }

        ViewData["TotalTaskCount"] = _curriculumService.GetTotalTaskCount();
        return View(task);
    }

    public sealed class CompleteTaskRequest
    {
        public int TaskId { get; set; }
    }

    [EnableRateLimiting("telemetry")]
    [IgnoreAntiforgeryToken]
    [HttpPost("/api/academy/complete")]
    public IActionResult CompleteTask([FromBody] CompleteTaskRequest? req)
    {
        int totalTasks = _curriculumService.GetTotalTaskCount();
        if (req == null || req.TaskId < 1 || req.TaskId > totalTasks)
        {
            return BadRequest(new { ok = false });
        }

        int? activeStudentId = ReadSignedStudentId();
        if (activeStudentId.HasValue && _studentService != null)
        {
            if (!_studentService.IsTaskUnlockedForStudent(activeStudentId.Value, req.TaskId))
            {
                return StatusCode(403, new { ok = false });
            }
            return Ok(new { ok = true, maxUnlocked = Math.Min(totalTasks, req.TaskId + 1) });
        }

        int currentMaxCompleted = ReadSignedGuestMaxCompleted();
        if (req.TaskId > currentMaxCompleted + 1)
        {
            return StatusCode(403, new { ok = false });
        }

        int updatedMax = Math.Max(currentMaxCompleted, req.TaskId);
        WriteSignedGuestMaxCompleted(updatedMax);
        return Ok(new { ok = true, maxUnlocked = Math.Min(totalTasks, updatedMax + 1) });
    }

    private bool IsTaskUnlockedForCurrentVisitor(int taskId)
    {
        if (taskId <= 1) return true;
        if (User?.Identity?.IsAuthenticated == true) return true;

        int? activeStudentId = ReadSignedStudentId();
        if (activeStudentId.HasValue && _studentService != null)
        {
            return _studentService.IsTaskUnlockedForStudent(activeStudentId.Value, taskId);
        }

        int guestMaxCompleted = ReadSignedGuestMaxCompleted();
        return taskId <= guestMaxCompleted + 1;
    }

    private int GetMaxUnlockedTaskIdForCurrentVisitor()
    {
        int total = _curriculumService.GetTotalTaskCount();
        if (User?.Identity?.IsAuthenticated == true) return total;

        int? activeStudentId = ReadSignedStudentId();
        if (activeStudentId.HasValue && _studentService != null)
        {
            for (int id = 1; id <= total; id++)
            {
                if (!_studentService.IsTaskUnlockedForStudent(activeStudentId.Value, id))
                {
                    return Math.Max(1, id - 1);
                }
            }
            return total;
        }

        return Math.Min(total, ReadSignedGuestMaxCompleted() + 1);
    }

    private int? ReadSignedStudentId()
    {
        if (_studentProtector == null || Request?.Cookies == null) return null;
        if (!Request.Cookies.TryGetValue(StudentCookieName, out var raw) || string.IsNullOrWhiteSpace(raw))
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

    private int ReadSignedGuestMaxCompleted()
    {
        if (_progressProtector == null || Request?.Cookies == null) return 0;
        if (!Request.Cookies.TryGetValue(GuestProgressCookieName, out var raw) || string.IsNullOrWhiteSpace(raw))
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

    private void WriteSignedGuestMaxCompleted(int maxCompleted)
    {
        if (_progressProtector == null || Response?.Cookies == null) return;
        string signed = _progressProtector.Protect(maxCompleted.ToString());
        Response.Cookies.Append(GuestProgressCookieName, signed, new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Lax,
            Secure = Request?.IsHttps == true,
            IsEssential = true,
            Expires = DateTimeOffset.UtcNow.AddDays(30)
        });
    }
}
