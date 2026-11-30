using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging.Abstractions;
using project_a.Repositories.Abstractions;
using project_a.Repositories.InMemory;

namespace project_a.Controllers;

public class TaskController : Controller
{
    private readonly ITaskRepository _taskRepository;
    private readonly ILogger<TaskController> _logger;

    public TaskController(
        ITaskRepository? taskRepository = null,
        ILogger<TaskController>? logger = null)
    {
        _taskRepository = taskRepository ?? new InMemoryTaskRepository();
        _logger = logger ?? NullLogger<TaskController>.Instance;
    }

    [Route("Gorev")]
    [Route("Gorev/{id:int}")]
    [Route("Gorev/Index/{id:int?}")]
    [Route("Task")]
    [Route("Task/{id:int}")]
    [Route("Task/Index/{id:int?}")]
    public IActionResult Index(int id = 1)
    {
        if (id < 1)
        {
            _logger.LogWarning("Out-of-range task id requested: {TaskId}. Redirecting to task 1.", id);
            return RedirectToAction(nameof(Index), new { id = 1 });
        }

        var task = _taskRepository.GetById(id);
        if (task == null)
        {
            _logger.LogWarning("Unknown task id requested: {TaskId}. Redirecting to task 1.", id);
            return RedirectToAction(nameof(Index), new { id = 1 });
        }

        ViewData["TotalTaskCount"] = _taskRepository.GetTotalCount();
        return View(task);
    }
}
