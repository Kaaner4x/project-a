using System;
using System.IO;
using System.Linq;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging.Abstractions;
using ProjectA.Web.Controllers;
using ProjectA.Data.Repositories.InMemory;
using ProjectA.Web.HealthChecks;
using ProjectA.Services.Implementations;

namespace ProjectA.Web.Tests
{
    public static class TestRunner
    {
        public static void RunAllTests()
        {
            Console.WriteLine("========================================");
            Console.WriteLine("🐍 RUNNING PÜSKÜL PYTHON ACADEMY TESTS");
            Console.WriteLine("========================================");

            int passed = 0;
            int failed = 0;

            void Assert(bool condition, string testName)
            {
                if (condition)
                {
                    Console.WriteLine($"[PASS] {testName}");
                    passed++;
                }
                else
                {
                    Console.ForegroundColor = ConsoleColor.Red;
                    Console.WriteLine($"[FAIL] {testName}");
                    Console.ResetColor();
                    failed++;
                }
            }

            // Test 1: PythonTaskRepository integrity (10 challenging 5-8th grade tasks)
            var repo = new InMemoryPythonTaskRepository();
            var allTasks = repo.GetAllTasks();
            Assert(allTasks.Count == 10, "PythonTaskRepository contains exactly 10 tasks");
            Assert(repo.GetTotalTaskCount() == 10, "GetTotalTaskCount returns 10");
            Assert(repo.GetTasksByChapter(1).Count == 10, "Chapter 1 contains all 10 tasks");

            for (int id = 1; id <= 10; id++)
            {
                var task = repo.GetTaskById(id);
                Assert(task != null, $"Python Task {id} exists");
                if (task != null)
                {
                    Assert(task.ChapterId == 1, $"Task {id} belongs to Chapter 1");
                    Assert(!string.IsNullOrWhiteSpace(task.Title), $"Task {id} has Title");
                    Assert(!string.IsNullOrWhiteSpace(task.Concept), $"Task {id} has Concept");
                    Assert(!string.IsNullOrWhiteSpace(task.Instruction), $"Task {id} has Instruction");
                    Assert(string.IsNullOrEmpty(task.Hint), $"Task {id} has no Hint (Pure Exam Mode)");
                    Assert(task.PreviousId == (id > 1 ? id - 1 : 0), $"Task {id} PreviousId is valid");
                    Assert(task.NextId == (id < 10 ? id + 1 : 0), $"Task {id} NextId is valid");
                }
            }

            Assert(repo.GetTaskById(0) == null, "GetTaskById(0) returns null");
            Assert(repo.GetTaskById(11) == null, "GetTaskById(11) returns null");

            // Test 2: CurriculumService, Controllers & HealthCheck (Strict N-Tier: Presentation -> Services -> Data -> Domain)
            var curriculumService = new CurriculumService(repo);
            Assert(curriculumService.GetTotalTaskCount() == 10, "CurriculumService.GetTotalTaskCount returns 10");
            Assert(curriculumService.GetTasksByChapter(99).Count == 0, "CurriculumService rejects invalid chapter id");

            var homeController = new HomeController(NullLogger<HomeController>.Instance, curriculumService);
            Assert(homeController.Index() is ViewResult, "HomeController.Index returns ViewResult");
            Assert(homeController.Privacy() is ViewResult, "HomeController.Privacy returns ViewResult");

            var academyController = new AcademyController(curriculumService);
            Assert(academyController.Index() is ViewResult, "AcademyController.Index returns ViewResult");
            Assert(academyController.Task(1) is ViewResult, "AcademyController.Task(1) returns ViewResult");
            Assert(academyController.Task(5) is ViewResult, "AcademyController.Task(5) returns ViewResult");
            Assert(academyController.Task(10) is ViewResult, "AcademyController.Task(10) returns ViewResult");
            Assert(academyController.Task(999) is RedirectToActionResult, "AcademyController.Task(999) redirects cleanly");

            var healthCheck = new CurriculumHealthCheck(curriculumService);
            var healthResult = healthCheck.CheckHealthAsync(new Microsoft.Extensions.Diagnostics.HealthChecks.HealthCheckContext()).GetAwaiter().GetResult();
            Assert(healthResult.Status == Microsoft.Extensions.Diagnostics.HealthChecks.HealthStatus.Healthy, "CurriculumHealthCheck reports Healthy");

            // Test 3: Static Assets, Views & Multi-Project N-Tier Structure Contracts
            string cwd = Directory.GetCurrentDirectory();
            string webRoot = Directory.Exists(Path.Combine(cwd, "Views"))
                ? cwd
                : Path.Combine(cwd, "src", "ProjectA.Web");
            string solutionRoot = Directory.Exists(Path.Combine(cwd, "src"))
                ? cwd
                : Path.GetFullPath(Path.Combine(cwd, "..", ".."));
            string wwwroot = Path.Combine(webRoot, "wwwroot");
            string viewsDir = Path.Combine(webRoot, "Views");
            string pyDir = Path.Combine(wwwroot, "js", "python-academy");

            Assert(File.Exists(Path.Combine(viewsDir, "Home", "Index.cshtml")), "Views/Home/Index.cshtml exists");
            Assert(File.Exists(Path.Combine(viewsDir, "Home", "Privacy.cshtml")), "Views/Home/Privacy.cshtml exists");
            Assert(File.Exists(Path.Combine(viewsDir, "Shared", "_Layout.cshtml")), "Views/Shared/_Layout.cshtml exists");
            Assert(File.Exists(Path.Combine(viewsDir, "Academy", "Index.cshtml")), "Views/Academy/Index.cshtml exists");
            Assert(File.Exists(Path.Combine(viewsDir, "Academy", "Task.cshtml")), "Views/Academy/Task.cshtml exists");

            Assert(!Directory.Exists(Path.Combine(viewsDir, "Chapter")), "Legacy Views/Chapter removed");
            Assert(!Directory.Exists(Path.Combine(viewsDir, "Task")), "Legacy Views/Task removed");
            Assert(!Directory.Exists(Path.Combine(viewsDir, "Workshop")), "Legacy Views/Workshop removed");
            Assert(File.Exists(Path.Combine(solutionRoot, "src", "ProjectA.Domain", "ProjectA.Domain.csproj")), "ProjectA.Domain.csproj exists");
            Assert(File.Exists(Path.Combine(solutionRoot, "src", "ProjectA.Data", "ProjectA.Data.csproj")), "ProjectA.Data.csproj exists");
            Assert(File.Exists(Path.Combine(solutionRoot, "src", "ProjectA.Services", "ProjectA.Services.csproj")), "ProjectA.Services.csproj exists");
            Assert(File.Exists(Path.Combine(solutionRoot, "src", "ProjectA.Web", "ProjectA.Web.csproj")), "ProjectA.Web.csproj exists");
            Assert(File.Exists(Path.Combine(solutionRoot, "src", "ProjectA.Domain", "Entities", "PythonTask.cs")), "ProjectA.Domain/Entities/PythonTask.cs exists");
            Assert(File.Exists(Path.Combine(solutionRoot, "src", "ProjectA.Services", "Implementations", "CurriculumService.cs")), "ProjectA.Services/Implementations/CurriculumService.cs exists");

            string pyRunnerJs = Path.Combine(pyDir, "python-ast-runner.js");
            string pyEditorJs = Path.Combine(pyDir, "python-slot-editor.js");
            string pyControllerJs = Path.Combine(pyDir, "python-academy-controller.js");
            string gridWorldJs = Path.Combine(wwwroot, "js", "grid-world-engine.js");
            string progressJs = Path.Combine(wwwroot, "js", "progress-manager.js");
            string siteCss = Path.Combine(wwwroot, "css", "site.css");
            string pyCss = Path.Combine(wwwroot, "css", "python-academy.css");

            Assert(File.Exists(Path.Combine(pyDir, "levels-ch1.js")), "levels-ch1.js exists");
            Assert(File.Exists(Path.Combine(pyDir, "levels-ch2.js")), "levels-ch2.js exists");
            Assert(File.Exists(Path.Combine(pyDir, "levels-ch3.js")), "levels-ch3.js exists");
            Assert(File.Exists(pyRunnerJs), "python-ast-runner.js exists");
            Assert(File.Exists(pyEditorJs), "python-slot-editor.js exists");
            Assert(File.Exists(pyControllerJs), "python-academy-controller.js exists");
            Assert(File.Exists(gridWorldJs), "grid-world-engine.js exists");
            Assert(File.Exists(progressJs), "progress-manager.js exists");
            Assert(File.Exists(siteCss), "site.css exists");
            Assert(File.Exists(pyCss), "python-academy.css exists");

            if (File.Exists(pyRunnerJs))
            {
                string runnerContent = File.ReadAllText(pyRunnerJs);
                Assert(!runnerContent.Contains("eval("), "python-ast-runner.js does not use eval()");
                Assert(runnerContent.Contains("parsePythonLines"), "python-ast-runner.js implements safe parser");
                Assert(runnerContent.Contains("parseBooleanCondition"), "python-ast-runner.js supports boolean not/and/or expressions");
                Assert(runnerContent.Contains("evaluateSensor"), "python-ast-runner.js uses GridWorldEngine.evaluateSensor");
            }

            string taskViewPath = Path.Combine(webRoot, "Views", "Academy", "Task.cshtml");
            if (File.Exists(taskViewPath))
            {
                string taskViewContent = File.ReadAllText(taskViewPath);
                Assert(!taskViewContent.Contains("hintToggleBtn"), "Task.cshtml removes Hint button (Pure Exam Mode)");
                Assert(!taskViewContent.Contains("pyVarWatcher"), "Task.cshtml has no variable watcher (Variable-Free Mode)");
            }

            if (File.Exists(siteCss))
            {
                string cssContent = File.ReadAllText(siteCss);
                Assert(cssContent.Contains("position: fixed") && cssContent.Contains("inset: 0") && cssContent.Contains("z-index: 1000"), "celebration-overlay is fixed full-screen layer");
                Assert(cssContent.Contains("100dvh"), "site.css supports 100dvh");
            }

            // Test 4: Multi-Layered Teacher & Classroom LMS End-to-End Tests
            LmsTests.Run(Assert);

            Console.WriteLine("========================================");
            Console.WriteLine($"TOTAL TESTS: {passed + failed} | PASSED: {passed} | FAILED: {failed}");
            Console.WriteLine("========================================");

            if (failed > 0)
            {
                Environment.Exit(1);
            }
        }
    }
}
