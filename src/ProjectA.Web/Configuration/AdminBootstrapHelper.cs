using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using ProjectA.Services.Abstractions;

namespace ProjectA.Web.Configuration;

public static class AdminBootstrapHelper
{
    public const string DevelopmentFallbackPassword = "PuskulAdmin123";
    public const int ProductionMinPasswordLength = 8;

    public static void EnsureAdminAccount(
        ITeacherAuthService authService,
        IConfiguration configuration,
        IHostEnvironment environment,
        ILogger logger)
    {
        ArgumentNullException.ThrowIfNull(authService);
        ArgumentNullException.ThrowIfNull(configuration);
        ArgumentNullException.ThrowIfNull(environment);
        ArgumentNullException.ThrowIfNull(logger);

        string? rawUser = configuration["ADMIN_USERNAME"];
        string adminUser = string.IsNullOrWhiteSpace(rawUser) ? "admin" : rawUser.Trim();
        string adminEmail = adminUser.Contains('@') ? adminUser : $"{adminUser}@puskul.local";

        string? configuredPassword = configuration["ADMIN_PASSWORD"];
        bool hasExplicitPassword = !string.IsNullOrWhiteSpace(configuredPassword);

        if (!environment.IsDevelopment())
        {
            if (!hasExplicitPassword)
            {
                throw new InvalidOperationException(
                    "ADMIN_PASSWORD environment variable must be set in non-Development environments. Application startup aborted (fail-closed).");
            }

            string trimmedPassword = configuredPassword!.Trim();
            if (string.Equals(trimmedPassword, DevelopmentFallbackPassword, StringComparison.OrdinalIgnoreCase))
            {
                throw new InvalidOperationException(
                    "ADMIN_PASSWORD cannot use the development fallback password in non-Development environments.");
            }

            if (trimmedPassword.Length < ProductionMinPasswordLength)
            {
                throw new InvalidOperationException(
                    $"ADMIN_PASSWORD must be at least {ProductionMinPasswordLength} characters long in non-Development environments.");
            }
        }
        else if (!hasExplicitPassword)
        {
            logger.LogWarning(
                "ADMIN_PASSWORD is not set in Development; using local development fallback only when creating an initial admin account.");
        }

        string passwordToSeed = hasExplicitPassword
            ? configuredPassword!.Trim()
            : DevelopmentFallbackPassword;

        // Only sync/rotate an existing admin's password when ADMIN_PASSWORD is explicitly configured.
        // A missing/empty ADMIN_PASSWORD must never overwrite an existing admin password.
        authService.EnsureVerifiedTeacher(
            "Admin",
            adminEmail,
            passwordToSeed,
            requireLoginCode: false,
            role: "Admin",
            syncPasswordAndRole: hasExplicitPassword);
    }
}
