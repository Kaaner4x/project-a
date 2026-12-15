using ProjectA.Services.DTOs;

namespace ProjectA.Services.Abstractions;

public interface IResearchAnalyticsService
{
    ResearchDashboardDto BuildResearchDashboard();
    StudentComparativeDetailDto? BuildStudentComparativeDetail(int studentId);
    bool DeleteStudent(int studentId);
    bool ResetStudentProgress(int studentId);
}
