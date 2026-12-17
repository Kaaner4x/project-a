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

    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        try
        {
            _connectionFactory.EnsureDatabaseInitialized();
            await using var conn = _connectionFactory.CreateConnection();
            await using var cmd = conn.CreateCommand();
            cmd.CommandText = "SELECT 1;";
            var result = await cmd.ExecuteScalarAsync(cancellationToken);
            return Convert.ToInt32(result) == 1
                ? HealthCheckResult.Healthy("SQLite veritabanı erişilebilir.")
                : HealthCheckResult.Unhealthy("SQLite sağlık sorgusu beklenmeyen sonuç döndürdü.");
        }
        catch (Exception ex)
        {
            return HealthCheckResult.Unhealthy("SQLite veritabanına erişilemedi.", ex);
        }
    }
}
