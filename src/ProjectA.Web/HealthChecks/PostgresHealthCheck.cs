using Microsoft.Extensions.Diagnostics.HealthChecks;
using ProjectA.Data.Postgres;

namespace ProjectA.Web.HealthChecks;

public sealed class PostgresHealthCheck : IHealthCheck
{
    private readonly IPostgresConnectionFactory _connectionFactory;

    public PostgresHealthCheck(IPostgresConnectionFactory connectionFactory)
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
                ? HealthCheckResult.Healthy("PostgreSQL (Neon) veritabanı erişilebilir.")
                : HealthCheckResult.Unhealthy("PostgreSQL sağlık sorgusu beklenmeyen sonuç döndürdü.");
        }
        catch (Exception ex)
        {
            return HealthCheckResult.Unhealthy("PostgreSQL veritabanına erişilemedi.", ex);
        }
    }
}
