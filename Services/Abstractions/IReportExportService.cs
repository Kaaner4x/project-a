using project_a.Services.DTOs;

namespace project_a.Services.Abstractions;

public interface IReportExportService
{
    byte[] ExportClassroomCsv(ClassroomDetailDto report);
    byte[] ExportClassroomJson(ClassroomDetailDto report);
}
