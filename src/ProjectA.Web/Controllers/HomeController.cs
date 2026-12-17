using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using ProjectA.Web.Models;
using ProjectA.Services.Abstractions;

namespace ProjectA.Web.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;
    private readonly ICurriculumService _curriculumService;

    public HomeController(ILogger<HomeController> logger, ICurriculumService curriculumService)
    {
        _logger = logger;
        _curriculumService = curriculumService;
    }

    public IActionResult Index()
    {
        var tasks = _curriculumService.GetAllTasks();
        return View(tasks);
    }

    [HttpGet("/Home/Privacy")]
    [HttpGet("/gizlilik")]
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
