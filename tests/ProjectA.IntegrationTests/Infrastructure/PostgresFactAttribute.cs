using Xunit;

namespace ProjectA.IntegrationTests.Infrastructure;

/// <summary>
/// Runs PostgreSQL integration tests when TEST_POSTGRES_URL is configured.
/// In CI (CI=true), fails loudly if TEST_POSTGRES_URL is missing instead of silently skipping.
/// </summary>
public sealed class PostgresFactAttribute : FactAttribute
{
    public PostgresFactAttribute()
    {
        string? url = Environment.GetEnvironmentVariable("TEST_POSTGRES_URL");
        if (string.IsNullOrWhiteSpace(url))
        {
            bool isCi = string.Equals(Environment.GetEnvironmentVariable("CI"), "true", StringComparison.OrdinalIgnoreCase);
            if (!isCi)
            {
                Skip = "TEST_POSTGRES_URL environment variable is not set; skipping live PostgreSQL integration tests locally.";
            }
        }
    }
}
