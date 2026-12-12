using ProjectA.Services.DTOs;

namespace ProjectA.Services.Abstractions;

public interface IReportExportService
{
    byte[] ExportClassroomCsv(ClassroomDetailDto report);
    byte[] ExportClassroomJson(ClassroomDetailDto report);
}
