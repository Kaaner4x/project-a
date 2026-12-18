using System.Net;
using Microsoft.Extensions.DependencyInjection;
using ProjectA.IntegrationTests.Infrastructure;
using ProjectA.Services.Abstractions;
using ProjectA.Web.Configuration;
using Xunit;

namespace ProjectA.IntegrationTests;

public sealed class AdminBootstrapSecurityTests
{
    [Theory]
    [InlineData("Production", "")]
    [InlineData("Production", "   ")]
    [InlineData("Staging", "")]
    public void NonDevelopment_MissingOrWhitespaceAdminPassword_FailsClosedOnStartup(string envName, string password)
    {
        using var factory = new PuskulWebApplicationFactory(
            environmentName: envName,
            adminPassword: password);

        var ex = Assert.Throws<InvalidOperationException>(() => _ = factory.CreateHttpsClient());
        Assert.Contains("ADMIN_PASSWORD", ex.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Theory]
    [InlineData("Production", AdminBootstrapHelper.DevelopmentFallbackPassword)]
    [InlineData("Production", "puskuladmin123")]
    [InlineData("Staging", "PUSKULADMIN123")]
    public void NonDevelopment_DefaultFallbackAdminPassword_CaseInsensitive_FailsClosedOnStartup(string envName, string password)
    {
        using var factory = new PuskulWebApplicationFactory(
            environmentName: envName,
            adminPassword: password);

        var ex = Assert.Throws<InvalidOperationException>(() => _ = factory.CreateHttpsClient());
        Assert.Contains("fallback", ex.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public void Production_TooShortAdminPassword_FailsClosedOnStartup()
    {
        using var factory = new PuskulWebApplicationFactory(
            environmentName: "Production",
            adminPassword: "short7");

        var ex = Assert.Throws<InvalidOperationException>(() => _ = factory.CreateHttpsClient());
        Assert.Contains("8", ex.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public void Development_EmptyAdminPassword_DoesNotOverwriteExistingAdminPassword()
    {
        string sharedTempDir = Path.Combine(Path.GetTempPath(), $"puskul-dev-pw-{Guid.NewGuid():N}");
        Directory.CreateDirectory(sharedTempDir);
        string sharedDbPath = Path.Combine(sharedTempDir, "shared.db");

        try
        {
            const string customPassword = "CustomSecurePassword!42";
            using (var firstBoot = new PuskulWebApplicationFactory(
                environmentName: "Production",
                adminPassword: customPassword,
                existingDbPath: sharedDbPath))
            {
                using var client1 = firstBoot.CreateHttpsClient();
                var auth = firstBoot.Services.GetRequiredService<ITeacherAuthService>();
                Assert.True(auth.Authenticate("admin@puskul.local", customPassword, out _).Success);
            }

            // Restart in Development with ADMIN_PASSWORD omitted: must NOT overwrite customPassword with PuskulAdmin123
            using (var secondBoot = new PuskulWebApplicationFactory(
                environmentName: "Development",
                adminPassword: string.Empty,
                existingDbPath: sharedDbPath))
            {
                using var client2 = secondBoot.CreateHttpsClient();
                var auth = secondBoot.Services.GetRequiredService<ITeacherAuthService>();
                Assert.True(auth.Authenticate("admin@puskul.local", customPassword, out _).Success);
                Assert.False(auth.Authenticate("admin@puskul.local", AdminBootstrapHelper.DevelopmentFallbackPassword, out _).Success);
            }
        }
        finally
        {
            Microsoft.Data.Sqlite.SqliteConnection.ClearAllPools();
            try { Directory.Delete(sharedTempDir, recursive: true); } catch { }
        }
    }

    [Fact]
    public async Task Production_ValidAdminPassword_StartsAndServesHealthReady()
    {
        using var factory = new PuskulWebApplicationFactory(environmentName: "Production");
        using var client = factory.CreateHttpsClient();

        using var response = await client.GetAsync("/health/ready");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }
}
