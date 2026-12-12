using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using ProjectA.Services.Abstractions;

namespace ProjectA.Web.Controllers;

public class AcademyController : Controller
{
    private const string StudentCookieName = "puskul_student_session";
    private readonly ICurriculumService _curriculumService;
    private readonly IStudentSessionService? _studentService;
    private readonly IDataProtector? _protector;

    public AcademyController(
        ICurriculumService curriculumService,
        IStudentSessionService? studentService = null,
        IDataProtectionProvider? dataProtectionProvider = null)
    {
        _curriculumService = curriculumService;
        _studentService = studentService;
        _protector = dataProtectionProvider?.CreateProtector("Puskul.StudentSession.v1");
    }

    [HttpGet("/Akademi")]
    [HttpGet("/Academy")]
    public IActionResult Index()
    {
        var tasks = _curriculumService.GetAllTasks();
        ViewData["TotalTaskCount"] = _curriculumService.GetTotalTaskCount();
        return View(tasks);
    }

    [HttpGet("/Akademi/Gorev/{id:int}")]
    [HttpGet("/Academy/Task/{id:int}")]
    public IActionResult Task(int id)
    {
        var task = _curriculumService.GetTaskById(id);
        if (task == null)
        {
            return RedirectToAction("Index");
        }

        int? activeStudentId = ReadSignedStudentId();
        if (activeStudentId.HasValue && _studentService != null && !_studentService.IsTaskUnlockedForStudent(activeStudentId.Value, id))
        {
            return RedirectToAction("Index");
        }

        ViewData["TotalTaskCount"] = _curriculumService.GetTotalTaskCount();
        return View(task);
    }

    private int? ReadSignedStudentId()
    {
        if (_protector == null || Request?.Cookies == null) return null;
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
}
