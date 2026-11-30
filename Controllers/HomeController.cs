using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using project_a.Models;
using project_a.Repositories.Abstractions;
using project_a.Repositories.InMemory;

namespace project_a.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;
    private readonly ITaskRepository _taskRepository;

    public HomeController(ILogger<HomeController> logger, ITaskRepository? taskRepository = null)
    {
        _logger = logger;
        _taskRepository = taskRepository ?? new InMemoryTaskRepository();
    }

    public IActionResult Index()
    {
        var tasks = _taskRepository.GetAll();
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
