using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using ProjectA.Services.Abstractions;
using ProjectA.Services.DTOs;

namespace ProjectA.Web.Controllers;

public sealed class StudentJoinController : Controller
{
    private const string StudentCookieName = "puskul_student_session";
    private readonly IStudentSessionService _studentService;
    private readonly ICurriculumService _curriculumService;
    private readonly IDataProtector _protector;

    public StudentJoinController(
        IStudentSessionService studentService,
        ICurriculumService curriculumService,
        IDataProtectionProvider dataProtectionProvider)
    {
        _studentService = studentService;
        _curriculumService = curriculumService;
        _protector = dataProtectionProvider.CreateProtector("Puskul.StudentSession.v1");
    }

    private int? ReadSignedStudentId()
    {
        if (!Request.Cookies.TryGetValue(StudentCookieName, out var raw) || string.IsNullOrWhiteSpace(raw))
            return null;
        try
        {
            var plain = _protector.Unprotect(raw);
            return int.TryParse(plain, out var id) ? id : null;
        }
        catch
        {
            return null;
        }
    }

    private void WriteSignedStudentId(int studentId)
    {
        var protectedVal = _protector.Protect(studentId.ToString());
        Response.Cookies.Append(StudentCookieName, protectedVal, new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Lax,
            Secure = Request.IsHttps,
            Expires = DateTimeOffset.UtcNow.AddDays(30)
        });
    }

    [HttpGet("/Katil")]
    [HttpGet("/teste-katil")]
    public IActionResult Index()
    {
        var activeId = ReadSignedStudentId();
        ViewData["ActiveStudent"] = activeId.HasValue ? _studentService.GetStudentState(activeId.Value) : null;
        return View();
    }

    [EnableRateLimiting("join")]
    [HttpPost("/Katil")]
    public IActionResult Index(string? fullName, string gradeSection, string fieldArea, string? customGrade = null, string? customFieldArea = null)
    {
        var result = _studentService.StartResearchSession(fullName, gradeSection, fieldArea, customGrade, customFieldArea);
        if (!result.Success || result.Data == null)
        {
            ViewData["Error"] = result.ErrorMessage;
            ViewData["FullName"] = fullName;
            ViewData["GradeSection"] = gradeSection;
            ViewData["FieldArea"] = fieldArea;
            ViewData["CustomGrade"] = customGrade;
            ViewData["CustomFieldArea"] = customFieldArea;
            return View();
        }

        WriteSignedStudentId(result.Data.StudentId);
        return Redirect("/Akademi");
    }

    [HttpPost("/Katil/Cikis")]
    public IActionResult LeaveClassroom()
    {
        Response.Cookies.Delete(StudentCookieName);
        return Redirect("/Katil");
    }

    [HttpGet("/api/student/state")]
    public IActionResult GetState()
    {
        var studentId = ReadSignedStudentId();
        if (!studentId.HasValue) return Ok(new { active = false });

        var state = _studentService.GetStudentState(studentId.Value);
        if (state == null)
        {
            Response.Cookies.Delete(StudentCookieName);
            return Ok(new { active = false });
        }

        return Ok(new
        {
            active = true,
            studentId = state.StudentId,
            fullName = state.FullName,
            gradeSection = state.GradeSection,
            fieldArea = state.FieldArea,
            classroomName = state.ClassroomName,
            joinCode = state.JoinCode,
            maxUnlockedChapter = state.MaxUnlockedChapter,
            completedTaskIds = state.CompletedTaskIds,
            totalTasks = _curriculumService.GetTotalTaskCount(),
            announcementText = state.AnnouncementText,
            targetStartTask = state.TargetStartTask,
            targetEndTask = state.TargetEndTask,
            targetDueDateUtc = state.TargetDueDateUtc,
            showLeaderboard = state.ShowLeaderboard
        });
    }

    [EnableRateLimiting("telemetry")]
    [IgnoreAntiforgeryToken]
    [HttpPost("/api/telemetry/event")]
    public IActionResult RecordTelemetry([FromBody] TelemetryEventDto? dto)
    {
        var studentId = ReadSignedStudentId();
        if (!studentId.HasValue || dto == null)
        {
            return Ok(new { recorded = false });
        }

        bool ok = _studentService.RecordTelemetry(studentId.Value, dto);
        return Ok(new { recorded = ok });
    }
}
