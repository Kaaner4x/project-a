using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging.Abstractions;
using project_a.Repositories.Abstractions;
using project_a.Repositories.InMemory;

namespace project_a.Controllers;

public class ChapterController : Controller
{
    private readonly ITaskRepository _taskRepository;
    private readonly ILogger<ChapterController> _logger;

    public ChapterController(
        ITaskRepository? taskRepository = null,
        ILogger<ChapterController>? logger = null)
    {
        _taskRepository = taskRepository ?? new InMemoryTaskRepository();
        _logger = logger ?? NullLogger<ChapterController>.Instance;
    }

    [Route("Bolum")]
    [Route("Bolum/{id:int?}")]
    [Route("Chapter")]
    [Route("Chapter/{id:int?}")]
    public IActionResult Index(int? id = null)
    {
        if (id.HasValue && !_taskRepository.IsValidChapter(id.Value))
        {
            _logger.LogWarning("Invalid chapter id requested: {ChapterId}. Redirecting to chapter 1.", id.Value);
            return RedirectToAction(nameof(Index), new { id = 1 });
        }

        var tasks = id.HasValue
            ? _taskRepository.GetByChapter(id.Value)
            : _taskRepository.GetAll();

        var chapter = id.HasValue ? _taskRepository.GetChapterById(id.Value) : null;

        ViewData["ChapterId"] = id ?? 0;
        ViewData["ChapterTitle"] = chapter?.Title ?? "Püskül'ün Macera Patikası";
        ViewData["ChapterDescription"] = chapter?.Description ?? "Renkli patikayı takip et, kodları çöz ve yıldızları topla!";
        ViewData["Chapters"] = _taskRepository.GetChapters();

        return View(tasks);
    }
}
