using System.Diagnostics;
using System.Text;
using System.Xml.Linq;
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

    [HttpGet("/sitemap.xml")]
    [ResponseCache(Duration = 3600)]
    public IActionResult Sitemap()
    {
        string baseUrl = $"{Request.Scheme}://{Request.Host}";
        XNamespace ns = "http://www.sitemaps.org/schemas/sitemap/0.9";
        var urls = new List<XElement>
        {
            new(ns + "url", new XElement(ns + "loc", $"{baseUrl}/")),
            new(ns + "url", new XElement(ns + "loc", $"{baseUrl}/Katil")),
            new(ns + "url", new XElement(ns + "loc", $"{baseUrl}/Akademi")),
            new(ns + "url", new XElement(ns + "loc", $"{baseUrl}/Home/Privacy"))
        };

        foreach (var task in _curriculumService.GetAllTasks())
        {
            urls.Add(new XElement(ns + "url", new XElement(ns + "loc", $"{baseUrl}/Akademi/Gorev/{task.Slug}")));
        }

        var doc = new XDocument(new XDeclaration("1.0", "utf-8", null), new XElement(ns + "urlset", urls));
        return Content(doc.ToString(), "application/xml", Encoding.UTF8);
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        var requestId = Activity.Current?.Id ?? HttpContext?.TraceIdentifier;
        _logger.LogError("Unhandled error rendered for RequestId {RequestId}", requestId);
        return View(new ErrorViewModel { RequestId = requestId });
    }
}
