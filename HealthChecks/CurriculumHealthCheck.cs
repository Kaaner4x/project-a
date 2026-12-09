using Microsoft.Extensions.Diagnostics.HealthChecks;
using project_a.Repositories.Abstractions;

namespace project_a.HealthChecks;

public sealed class CurriculumHealthCheck : IHealthCheck
{
    private readonly IPythonTaskRepository _pythonTaskRepository;

    public CurriculumHealthCheck(IPythonTaskRepository pythonTaskRepository)
    {
        _pythonTaskRepository = pythonTaskRepository;
    }

    public Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        var totalTasks = _pythonTaskRepository.GetTotalTaskCount();
        if (totalTasks > 0)
        {
            return Task.FromResult(HealthCheckResult.Healthy($"Python Akademi müfredatı hazır ({totalTasks} görev)."));
        }

        return Task.FromResult(HealthCheckResult.Unhealthy("Python Akademi görevleri yüklenemedi."));
    }
}
