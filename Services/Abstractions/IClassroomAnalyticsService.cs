using project_a.Services.DTOs;

namespace project_a.Services.Abstractions;

public interface IClassroomAnalyticsService
{
    ClassroomDetailDto? BuildClassroomReport(int classroomId, int teacherId);
    StudentDetailDto? BuildStudentDetail(int studentId, int teacherId);
    CertificateDto? BuildStudentCertificate(int studentId, int teacherId);
    IReadOnlyList<CertificateDto>? BuildBulkCertificates(int classroomId, int teacherId);
    ClassroomBadgesDto? BuildClassroomBadges(int classroomId, int teacherId);
}
