using System.Security.Claims;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.StaticFiles;
using ProjectA.Data.Postgres;
using ProjectA.Data.Repositories.Abstractions;
using ProjectA.Data.Repositories.InMemory;
using ProjectA.Data.Repositories.Postgres;
using ProjectA.Data.Repositories.Sqlite;
using ProjectA.Data.Sqlite;
using ProjectA.Web.Configuration;
using ProjectA.Web.HealthChecks;
using ProjectA.Web.Middleware;
using ProjectA.Services.Abstractions;
using ProjectA.Services.Implementations;

if (args.Contains("--test"))
{
    ProjectA.Web.Tests.TestRunner.RunAllTests();
    return;
}

DotEnvLoader.LoadIfPresent();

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

builder.Services.AddSingleton<IPythonTaskRepository, InMemoryPythonTaskRepository>();

string? postgresUrl = Environment.GetEnvironmentVariable("DATABASE_URL")
    ?? builder.Configuration.GetConnectionString("Postgres");
bool usePostgres = !string.IsNullOrWhiteSpace(postgresUrl);

if (usePostgres)
{
    builder.Services.AddSingleton<IPostgresConnectionFactory>(_ => new PostgresConnectionFactory(postgresUrl!));
    builder.Services.AddSingleton<ITeacherRepository, PostgresTeacherRepository>();
    builder.Services.AddSingleton<IClassroomRepository, PostgresClassroomRepository>();
    builder.Services.AddSingleton<IStudentRepository, PostgresStudentRepository>();
    builder.Services.AddSingleton<IStudentProgressRepository, PostgresStudentProgressRepository>();
}
else
{
    var dbPath = Environment.GetEnvironmentVariable("PUSKUL_DB_PATH")
        ?? Path.Combine(builder.Environment.ContentRootPath, "App_Data", "puskul.db");
    builder.Services.AddSingleton<ISqliteConnectionFactory>(_ => new SqliteConnectionFactory(dbPath));
    builder.Services.AddSingleton<ITeacherRepository, SqliteTeacherRepository>();
    builder.Services.AddSingleton<IClassroomRepository, SqliteClassroomRepository>();
    builder.Services.AddSingleton<IStudentRepository, SqliteStudentRepository>();
    builder.Services.AddSingleton<IStudentProgressRepository, SqliteStudentProgressRepository>();
}

builder.Services.AddSingleton<IEmailSender, SmtpEmailSender>();
builder.Services.AddSingleton<ICurriculumService, CurriculumService>();
builder.Services.AddSingleton<ITeacherAuthService, TeacherAuthService>();
builder.Services.AddSingleton<IClassroomService, ClassroomService>();
builder.Services.AddSingleton<IStudentSessionService, StudentSessionService>();
builder.Services.AddSingleton<IClassroomAnalyticsService, ClassroomAnalyticsService>();
builder.Services.AddSingleton<IResearchAnalyticsService, ResearchAnalyticsService>();
builder.Services.AddSingleton<IExcelExportService, ExcelExportService>();
builder.Services.AddSingleton<IReportExportService, ReportExportService>();

var keysPath = Environment.GetEnvironmentVariable("PUSKUL_KEYS_PATH")
    ?? Path.Combine(builder.Environment.ContentRootPath, "App_Data", "keys");
Directory.CreateDirectory(keysPath);
builder.Services.AddDataProtection()
    .PersistKeysToFileSystem(new DirectoryInfo(keysPath))
    .SetApplicationName("PuskulPythonAkademi");

builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "puskul_teacher_auth";
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Lax;
        options.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
            ? CookieSecurePolicy.SameAsRequest
            : CookieSecurePolicy.Always;
        options.LoginPath = "/Admin/Giris";
        options.AccessDeniedPath = "/Admin/Giris";
        options.LogoutPath = "/Admin/Cikis";
        options.ExpireTimeSpan = TimeSpan.FromDays(7);
        options.SlidingExpiration = true;
        options.Events = new CookieAuthenticationEvents
        {
            OnRedirectToLogin = context =>
            {
                context.Response.Redirect("/Admin/Giris");
                return Task.CompletedTask;
            },
            OnValidatePrincipal = async context =>
            {
                var idClaim = context.Principal?.FindFirstValue(ClaimTypes.NameIdentifier);
                if (!int.TryParse(idClaim, out int teacherId))
                {
                    context.RejectPrincipal();
                    await context.HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
                    return;
                }

                var authService = context.HttpContext.RequestServices.GetRequiredService<ITeacherAuthService>();
                var teacher = authService.GetById(teacherId);
                var cookieStamp = context.Principal?.FindFirstValue("SecurityStamp") ?? string.Empty;

                if (teacher == null ||
                    (!string.IsNullOrEmpty(teacher.SecurityStamp) &&
                     !string.Equals(cookieStamp, teacher.SecurityStamp, StringComparison.Ordinal)))
                {
                    context.RejectPrincipal();
                    await context.HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
                }
            }
        };
    });

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddPolicy("auth", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 10,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));

    options.AddPolicy("join", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 15,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));

    options.AddPolicy("telemetry", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 90,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));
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
    options.ForwardLimit = 1;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

var healthChecks = builder.Services.AddHealthChecks()
    .AddCheck<CurriculumHealthCheck>("curriculum", tags: ["ready"]);
if (usePostgres)
    healthChecks.AddCheck<PostgresHealthCheck>("postgres", tags: ["ready"]);
else
    healthChecks.AddCheck<SqliteHealthCheck>("sqlite", tags: ["ready"]);

var app = builder.Build();

{
    var authSeed = app.Services.GetRequiredService<ITeacherAuthService>();
    string adminUser = Environment.GetEnvironmentVariable("ADMIN_USERNAME") ?? "admin";
    string adminEmail = adminUser.Contains('@') ? adminUser : $"{adminUser}@puskul.local";
    string? configuredAdminPass = Environment.GetEnvironmentVariable("ADMIN_PASSWORD");
    if (string.IsNullOrWhiteSpace(configuredAdminPass) && !app.Environment.IsDevelopment())
    {
        app.Logger.LogWarning("ADMIN_PASSWORD environment variable is not set; using prototype default admin password. Set ADMIN_PASSWORD before production deployment.");
    }
    string adminPass = string.IsNullOrWhiteSpace(configuredAdminPass) ? "PuskulAdmin123" : configuredAdminPass;
    authSeed.EnsureVerifiedTeacher(
        "Admin",
        adminEmail,
        adminPass,
        requireLoginCode: false,
        role: "Admin",
        syncPasswordAndRole: true);
}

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

var staticContentTypes = new FileExtensionContentTypeProvider();
staticContentTypes.Mappings[".wasm"] = "application/wasm";
staticContentTypes.Mappings[".data"] = "application/octet-stream";
staticContentTypes.Mappings[".love"] = "application/zip";
app.UseStaticFiles(new StaticFileOptions
{
    ContentTypeProvider = staticContentTypes
});
app.UseRouting();
app.UseRateLimiter();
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
