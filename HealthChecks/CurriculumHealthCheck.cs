using Microsoft.Extensions.Diagnostics.HealthChecks;
using project_a.Repositories.Abstractions;

namespace project_a.HealthChecks;

public sealed class CurriculumHealthCheck : IHealthCheck
{
    private readonly ITaskRepository _taskRepository;

    public CurriculumHealthCheck(ITaskRepository taskRepository)
    {
        _taskRepository = taskRepository;
    }

    public Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        var totalTasks = _taskRepository.GetTotalCount();
        if (totalTasks > 0)
        {
            return Task.FromResult(HealthCheckResult.Healthy($"Müfredat hazır ({totalTasks} görev)."));
        }

        return Task.FromResult(HealthCheckResult.Unhealthy("Müfredat görevleri yüklenemedi."));
    }
}
