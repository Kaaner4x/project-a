using Microsoft.Extensions.Diagnostics.HealthChecks;
using ProjectA.Services.Abstractions;

namespace ProjectA.Web.HealthChecks;

public sealed class CurriculumHealthCheck : IHealthCheck
{
    private readonly ICurriculumService _curriculumService;

    public CurriculumHealthCheck(ICurriculumService curriculumService)
    {
        _curriculumService = curriculumService;
    }

    public Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        var totalTasks = _curriculumService.GetTotalTaskCount();
        if (totalTasks > 0)
        {
            return Task.FromResult(HealthCheckResult.Healthy($"Python Akademi müfredatı hazır ({totalTasks} görev)."));
        }

        return Task.FromResult(HealthCheckResult.Unhealthy("Python Akademi görevleri yüklenemedi."));
    }
}
