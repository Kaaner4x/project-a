namespace ProjectA.Web.Configuration;

public interface IStudentCookieAccessor
{
    int? ReadSignedStudentId(HttpRequest? request);
    void WriteSignedStudentId(HttpContext context, int studentId);
    void ClearStudentCookie(HttpResponse response);
    int ReadSignedGuestMaxCompleted(HttpRequest? request);
    void WriteSignedGuestMaxCompleted(HttpContext context, int maxCompleted);
}
