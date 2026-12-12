using Microsoft.Extensions.Diagnostics.HealthChecks;
using ProjectA.Data.Sqlite;

namespace ProjectA.Web.HealthChecks;

public sealed class SqliteHealthCheck : IHealthCheck
{
    private readonly ISqliteConnectionFactory _connectionFactory;

    public SqliteHealthCheck(ISqliteConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        try
        {
            _connectionFactory.EnsureDatabaseInitialized();
            using var conn = _connectionFactory.CreateConnection();
            using var cmd = conn.CreateCommand();
            cmd.CommandText = "SELECT 1;";
            var result = cmd.ExecuteScalar();
            return Convert.ToInt32(result) == 1
                ? Task.FromResult(HealthCheckResult.Healthy("SQLite veritabanı erişilebilir."))
                : Task.FromResult(HealthCheckResult.Unhealthy("SQLite sağlık sorgusu beklenmeyen sonuç döndürdü."));
        }
        catch (Exception ex)
        {
            return Task.FromResult(HealthCheckResult.Unhealthy("SQLite veritabanına erişilemedi.", ex));
        }
    }
}
