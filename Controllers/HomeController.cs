using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using project_a.Models;
using project_a.Repositories.Abstractions;
using project_a.Repositories.InMemory;

namespace project_a.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;
    private readonly IPythonTaskRepository _pythonTaskRepository;

    public HomeController(ILogger<HomeController> logger, IPythonTaskRepository? pythonTaskRepository = null)
    {
        _logger = logger;
        _pythonTaskRepository = pythonTaskRepository ?? new InMemoryPythonTaskRepository();
    }

    public IActionResult Index()
    {
        var tasks = _pythonTaskRepository.GetAllTasks();
        return View(tasks);
    }

    public IActionResult Privacy()
    {
        return View();
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        var requestId = Activity.Current?.Id ?? HttpContext?.TraceIdentifier;
        _logger.LogError("Unhandled error rendered for RequestId {RequestId}", requestId);
        return View(new ErrorViewModel { RequestId = requestId });
    }
}
