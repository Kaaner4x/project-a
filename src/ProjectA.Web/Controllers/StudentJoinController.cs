using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using ProjectA.Services.Abstractions;
using ProjectA.Services.DTOs;
using ProjectA.Web.Configuration;

namespace ProjectA.Web.Controllers;

public sealed class StudentJoinController : Controller
{
    private readonly IStudentSessionService _studentService;
    private readonly ICurriculumService _curriculumService;
    private readonly IStudentCookieAccessor _cookieAccessor;

    public StudentJoinController(
        IStudentSessionService studentService,
        ICurriculumService curriculumService,
        IStudentCookieAccessor cookieAccessor)
    {
        _studentService = studentService;
        _curriculumService = curriculumService;
        _cookieAccessor = cookieAccessor;
    }

    [HttpGet("/Katil")]
    [HttpGet("/teste-katil")]
    public IActionResult Index()
    {
        var activeId = _cookieAccessor.ReadSignedStudentId(Request);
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

        _cookieAccessor.WriteSignedStudentId(HttpContext, result.Data.StudentId);
        return Redirect("/Akademi");
    }

    [HttpPost("/Katil/Cikis")]
    public IActionResult LeaveClassroom()
    {
        _cookieAccessor.ClearStudentCookie(Response);
        return Redirect("/Katil");
    }

    [HttpGet("/api/student/state")]
    public IActionResult GetState()
    {
        var studentId = _cookieAccessor.ReadSignedStudentId(Request);
        if (!studentId.HasValue) return Ok(new { active = false });

        var state = _studentService.GetStudentState(studentId.Value);
        if (state == null)
        {
            _cookieAccessor.ClearStudentCookie(Response);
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
        var studentId = _cookieAccessor.ReadSignedStudentId(Request);
        if (!studentId.HasValue || dto == null)
        {
            return Ok(new { recorded = false });
        }

        if (!_studentService.IsTaskUnlockedForStudent(studentId.Value, dto.TaskId))
        {
            return StatusCode(403, new { recorded = false });
        }

        bool ok = _studentService.RecordTelemetry(studentId.Value, dto);
        return Ok(new { recorded = ok });
    }
}
