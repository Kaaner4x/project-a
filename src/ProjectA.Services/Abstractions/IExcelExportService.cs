using ProjectA.Services.DTOs;

namespace ProjectA.Services.Abstractions;

public interface IExcelExportService
{
    byte[] ExportResearchWorkbook(ResearchDashboardDto dashboard, bool anonymize = false);
}
