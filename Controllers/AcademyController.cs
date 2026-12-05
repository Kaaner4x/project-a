using Microsoft.AspNetCore.Mvc;
using project_a.Repositories.Abstractions;

namespace project_a.Controllers;

public class AcademyController : Controller
{
    private readonly IPythonTaskRepository _pythonTaskRepository;

    public AcademyController(IPythonTaskRepository pythonTaskRepository)
    {
        _pythonTaskRepository = pythonTaskRepository;
    }

    [HttpGet("/Akademi")]
    [HttpGet("/Academy")]
    public IActionResult Index()
    {
        var tasks = _pythonTaskRepository.GetAllTasks();
        ViewData["TotalTaskCount"] = _pythonTaskRepository.GetTotalTaskCount();
        return View(tasks);
    }

    [HttpGet("/Akademi/Gorev/{id:int}")]
    [HttpGet("/Academy/Task/{id:int}")]
    public IActionResult Task(int id)
    {
        var task = _pythonTaskRepository.GetTaskById(id);
        if (task == null)
        {
            return RedirectToAction("Index");
        }

        ViewData["TotalTaskCount"] = _pythonTaskRepository.GetTotalTaskCount();
        return View(task);
    }
}
