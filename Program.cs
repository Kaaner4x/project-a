using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Mvc;
using project_a.Data.Repositories.Abstractions;
using project_a.Data.Repositories.Sqlite;
using project_a.Data.Sqlite;
using project_a.HealthChecks;
using project_a.Middleware;
using project_a.Repositories.Abstractions;
using project_a.Repositories.InMemory;
using project_a.Services.Abstractions;
using project_a.Services.Implementations;

if (args.Contains("--test"))
{
    project_a.Tests.TestRunner.RunAllTests();
    return;
}

var builder = WebApplication.CreateBuilder(args);

var portEnv = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrWhiteSpace(portEnv) && int.TryParse(portEnv, out var dynamicPort))
{
    builder.WebHost.UseUrls($"http://+:{dynamicPort}");
}

builder.WebHost.ConfigureKestrel(options =>
{
    options.AddServerHeader = false;
});

// 1. Curriculum Repository
builder.Services.AddSingleton<IPythonTaskRepository, InMemoryPythonTaskRepository>();

// 2. Data Layer (SQLite + Repositories)
var dbPath = Environment.GetEnvironmentVariable("PUSKUL_DB_PATH")
    ?? Path.Combine(builder.Environment.ContentRootPath, "App_Data", "puskul.db");
builder.Services.AddSingleton<ISqliteConnectionFactory>(_ => new SqliteConnectionFactory(dbPath));
builder.Services.AddSingleton<ITeacherRepository, SqliteTeacherRepository>();
builder.Services.AddSingleton<IClassroomRepository, SqliteClassroomRepository>();
builder.Services.AddSingleton<IStudentRepository, SqliteStudentRepository>();
builder.Services.AddSingleton<IStudentProgressRepository, SqliteStudentProgressRepository>();

// 3. Business Services Layer
builder.Services.AddSingleton<ITeacherAuthService, TeacherAuthService>();
builder.Services.AddSingleton<IClassroomService, ClassroomService>();
builder.Services.AddSingleton<IStudentSessionService, StudentSessionService>();
builder.Services.AddSingleton<IClassroomAnalyticsService, ClassroomAnalyticsService>();
builder.Services.AddSingleton<IReportExportService, ReportExportService>();

// 4. Authentication & Security
builder.Services.AddDataProtection();
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "puskul_teacher_auth";
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Lax;
        options.LoginPath = "/Ogretmen/Giris";
        options.LogoutPath = "/Ogretmen/Cikis";
        options.ExpireTimeSpan = TimeSpan.FromDays(7);
        options.SlidingExpiration = true;
    });

builder.Services.AddControllersWithViews(options =>
{
    options.Filters.Add(new AutoValidateAntiforgeryTokenAttribute());
});

builder.Services.AddHsts(options =>
{
    options.MaxAge = TimeSpan.FromDays(365);
    options.IncludeSubDomains = true;
    options.Preload = true;
});

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

builder.Services.AddHealthChecks()
    .AddCheck<CurriculumHealthCheck>("curriculum", tags: ["ready"]);

var app = builder.Build();

app.UseForwardedHeaders();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

if (string.IsNullOrWhiteSpace(portEnv))
{
    app.UseHttpsRedirection();
}

app.UseMiddleware<SecurityHeadersMiddleware>();

app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();

app.MapStaticAssets();

app.MapHealthChecks("/health/live", new HealthCheckOptions
{
    Predicate = _ => false
});

app.MapHealthChecks("/health/ready", new HealthCheckOptions
{
    Predicate = registration => registration.Tags.Contains("ready")
});

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();

app.Run();

public partial class Program { }
