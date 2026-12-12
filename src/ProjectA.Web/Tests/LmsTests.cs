using System;
using System.IO;
using System.Linq;
using System.Text;
using Microsoft.Data.Sqlite;
using ProjectA.Data.Repositories.InMemory;
using ProjectA.Data.Repositories.Sqlite;
using ProjectA.Data.Sqlite;
using ProjectA.Services.DTOs;
using ProjectA.Services.Implementations;

namespace ProjectA.Web.Tests;

public static class LmsTests
{
    public static void Run(Action<bool, string> assert)
    {
        string tempDbPath = Path.Combine(Path.GetTempPath(), $"puskul-lms-test-{Guid.NewGuid():N}.db");
        try
        {
            var factory = new SqliteConnectionFactory(tempDbPath);
            factory.EnsureDatabaseInitialized();

            var teacherRepo = new SqliteTeacherRepository(factory);
            var classroomRepo = new SqliteClassroomRepository(factory);
            var studentRepo = new SqliteStudentRepository(factory);
            var progressRepo = new SqliteStudentProgressRepository(factory);
            var taskRepo = new InMemoryPythonTaskRepository();

            var authService = new TeacherAuthService(teacherRepo);
            var classroomService = new ClassroomService(classroomRepo, studentRepo, progressRepo);
            var studentService = new StudentSessionService(classroomRepo, studentRepo, progressRepo);
            var analyticsService = new ClassroomAnalyticsService(classroomRepo, teacherRepo, studentRepo, progressRepo, taskRepo);
            var exportService = new ReportExportService();

            // 1. Teacher Registration & Authentication
            var reg1 = authService.Register("Ayşe Yılmaz", "ayse@okul.edu.tr", "GucluSifre123");
            assert(reg1.Success && reg1.Data != null && reg1.Data.Id > 0, "LMS: Teacher registration succeeds");

            var regDup = authService.Register("Başka Öğretmen", "AYSE@okul.edu.tr", "Sifre456");
            assert(!regDup.Success, "LMS: Duplicate teacher email is rejected (case-insensitive)");

            var authOk = authService.Authenticate("ayse@okul.edu.tr", "GucluSifre123");
            assert(authOk.Success && authOk.Data?.Id == reg1.Data!.Id, "LMS: Teacher authentication succeeds with valid password");

            var authFail = authService.Authenticate("ayse@okul.edu.tr", "YanlisSifre");
            assert(!authFail.Success, "LMS: Teacher authentication rejects invalid password");

            var reg2 = authService.Register("Mehmet Demir", "mehmet@okul.edu.tr", "Sifre789");
            assert(reg2.Success && reg2.Data != null, "LMS: Second teacher registration succeeds");

            int teacher1Id = reg1.Data!.Id;
            int teacher2Id = reg2.Data!.Id;

            // 2. Classroom Creation, Pacing & Ownership Isolation
            var clsRes = classroomService.CreateClassroom(teacher1Id, "5-A Python Kodlama", maxUnlockedChapter: 2);
            assert(clsRes.Success && clsRes.Data != null, "LMS: Classroom creation succeeds");
            var classroom = clsRes.Data!;
            assert(classroom.JoinCode.StartsWith("PSK-", StringComparison.Ordinal) && classroom.JoinCode.Length == 8, "LMS: JoinCode follows PSK-XXXX format");
            assert(classroom.MaxUnlockedChapter == 2, "LMS: Initial MaxUnlockedChapter persisted");

            assert(classroomService.GetOwnedClassroom(classroom.Id, teacher2Id) == null, "LMS: Other teacher cannot access classroom");
            assert(!classroomService.UpdatePacing(classroom.Id, teacher2Id, 1), "LMS: Other teacher cannot update pacing");
            assert(classroomService.UpdatePacing(classroom.Id, teacher1Id, 1), "LMS: Owner can update pacing to Chapter 1");
            assert(classroomService.GetOwnedClassroom(classroom.Id, teacher1Id)?.MaxUnlockedChapter == 1, "LMS: Updated pacing persisted");

            // 3. Student Join & Resume (KVKK-friendly username whitelist + 1..12 grade + 4-digit PIN)
            var joinBad = studentService.JoinOrResume("PSK-0000", "ali_kodcu", "5. Sınıf", "1453");
            assert(!joinBad.Success, "LMS: Invalid classroom code rejected");

            var joinXss = studentService.JoinOrResume(classroom.JoinCode, "');alert(1);//", "5. Sınıf", "1453");
            assert(!joinXss.Success, "Security P0: XSS single-quote username rejected by whitelist");

            var joinBadPin = studentService.JoinOrResume(classroom.JoinCode, "ali_kodcu", "5. Sınıf", "12");
            assert(!joinBadPin.Success, "Security P1: Non-4-digit PIN rejected");

            var joinBadGrade = studentService.JoinOrResume(classroom.JoinCode, "ali_kodcu", "13. Sınıf", "1453");
            assert(!joinBadGrade.Success, "LMS: Out-of-range grade level (13. Sınıf) rejected");

            var join1 = studentService.JoinOrResume(classroom.JoinCode, "ali_kodcu", "5. Sınıf", "1453");
            assert(join1.Success && join1.Data != null && !join1.Data.IsReturningStudent, "LMS: First student joins cleanly with PIN");

            var joinWrongPin = studentService.JoinOrResume(classroom.JoinCode, "ali_kodcu", "5. Sınıf", "9999");
            assert(!joinWrongPin.Success, "Security P1: Wrong PIN blocks student account takeover");

            var joinResume = studentService.JoinOrResume(classroom.JoinCode.ToLowerInvariant(), "ALI_KODCU", "5", "1453");
            assert(joinResume.Success && joinResume.Data != null && joinResume.Data.IsReturningStudent && joinResume.Data.StudentId == join1.Data!.StudentId, "LMS: Returning student resumes same record with valid PIN");

            var join2 = studentService.JoinOrResume(classroom.JoinCode, "zeynep_py", "5. Sınıf", "2026");
            assert(join2.Success && join2.Data != null && join2.Data.StudentId != join1.Data!.StudentId, "LMS: Second student gets separate record");

            int aliId = join1.Data!.StudentId;
            int zeynepId = join2.Data!.StudentId;

            // 4. Telemetry Recording & Server-Side Pacing Lock Enforcement
            assert(studentService.RecordTelemetry(aliId, new TelemetryEventDto { TaskId = 1, EventType = "syntax_error", ElapsedSeconds = 12 }), "LMS: Records syntax_error telemetry");
            assert(studentService.RecordTelemetry(aliId, new TelemetryEventDto { TaskId = 1, EventType = "hint", ElapsedSeconds = 5 }), "LMS: Records hint telemetry");
            assert(studentService.RecordTelemetry(aliId, new TelemetryEventDto { TaskId = 1, EventType = "complete", ElapsedSeconds = 20 }), "LMS: Records complete telemetry");
            assert(!studentService.IsTaskUnlockedForStudent(aliId, 16), "Security P1: Server pacing lock blocks Task 16 when MaxUnlockedChapter=1");
            assert(!studentService.RecordTelemetry(aliId, new TelemetryEventDto { TaskId = 16, EventType = "complete", ElapsedSeconds = 30 }), "Security P1: Telemetry rejects Task 16 when MaxUnlockedChapter=1");
            assert(classroomService.UpdatePacing(classroom.Id, teacher1Id, 2), "LMS: Owner unlocks Chapter 2");
            assert(studentService.IsTaskUnlockedForStudent(aliId, 16), "Security P1: Server pacing allows Task 16 after Chapter 2 unlocked");
            assert(studentService.RecordTelemetry(aliId, new TelemetryEventDto { TaskId = 16, EventType = "complete", ElapsedSeconds = 30 }), "LMS: Records Ch2 complete telemetry once unlocked");
            assert(classroomService.UpdatePacing(classroom.Id, teacher1Id, 1), "LMS: Owner restores pacing back to Chapter 1");
            assert(!studentService.RecordTelemetry(aliId, new TelemetryEventDto { TaskId = 999, EventType = "complete", ElapsedSeconds = 5 }), "LMS: Rejects out-of-range TaskId");

            // Zeynep struggles on Task 2 (triggers struggling task + needs attention: >= 8 errors)
            for (int i = 0; i < 8; i++)
            {
                studentService.RecordTelemetry(zeynepId, new TelemetryEventDto { TaskId = 2, EventType = "logic_error", ElapsedSeconds = 15 });
            }

            var aliState = studentService.GetStudentState(aliId);
            assert(aliState != null && aliState.CompletedTaskIds.Contains(1) && aliState.CompletedTaskIds.Contains(16), "LMS: Student state returns synced completed task IDs");
            assert(aliState != null && aliState.MaxUnlockedChapter == 1, "LMS: Student state reflects teacher pacing lock");

            // 5. Analytics, Smart Alerts & Certificate
            var report = analyticsService.BuildClassroomReport(classroom.Id, teacher1Id);
            assert(report != null, "LMS: Classroom analytics report builds cleanly");
            assert(report!.Students.Count == 2, "LMS: Report contains both students");
            assert(report.TotalCompletedTasks == 2, "LMS: Report reflects total completed tasks");

            var aliRow = report.Students.FirstOrDefault(s => s.StudentId == aliId);
            var zeynepRow = report.Students.FirstOrDefault(s => s.StudentId == zeynepId);
            assert(aliRow != null && aliRow.CompletedCount == 2 && aliRow.TotalTasks == 50 && aliRow.Chapter1Completed == 1 && aliRow.Chapter2Completed == 1, "LMS: Ali's chapter progress breakdown is accurate");
            assert(aliRow != null && aliRow.TotalSyntaxErrors == 1 && aliRow.TotalHints == 1 && aliRow.TotalTimeSeconds == 67, "LMS: Ali's error/hint/time stats are accurate");
            assert(zeynepRow != null && zeynepRow.NeedsAttention, "LMS: Zeynep flagged as NeedsAttention after repeated errors");
            assert(report.TopStrugglingTasks.Any(t => t.TaskId == 2), "LMS: Task 2 appears in TopStrugglingTasks");

            var cert = analyticsService.BuildStudentCertificate(aliId, teacher1Id);
            assert(cert != null && cert.StudentName == "ali_kodcu" && cert.CompletedCount == 2 && cert.TotalTasks == 50, "LMS: Certificate builds for owned student");
            assert(analyticsService.BuildStudentCertificate(aliId, teacher2Id) == null, "LMS: Certificate denied for non-owner teacher");

            // 6. CSV (UTF-8 BOM + Formula Injection Protection) & JSON Exports
            byte[] csvBytes = exportService.ExportClassroomCsv(report);
            assert(csvBytes.Length > 3 && csvBytes[0] == 0xEF && csvBytes[1] == 0xBB && csvBytes[2] == 0xBF, "LMS: CSV export includes UTF-8 BOM for Excel Turkish support");
            string csvText = Encoding.UTF8.GetString(csvBytes, 3, csvBytes.Length - 3);
            assert(csvText.Contains("ali_kodcu") && csvText.Contains("zeynep_py"), "LMS: CSV export includes student rows");

            var formulaReport = new ClassroomDetailDto
            {
                Classroom = report.Classroom,
                Students = new[] { new StudentSummaryDto { FullName = "=1+1", GradeSection = "5. Sınıf" } }
            };
            byte[] formulaCsv = exportService.ExportClassroomCsv(formulaReport);
            string formulaCsvText = Encoding.UTF8.GetString(formulaCsv, 3, formulaCsv.Length - 3);
            assert(formulaCsvText.Contains("\"'=1+1\""), "Security P1: CSV export neutralizes leading '=' formula injection");

            var sqliteHealth = new ProjectA.Web.HealthChecks.SqliteHealthCheck(factory);
            var dbHealthRes = sqliteHealth.CheckHealthAsync(new Microsoft.Extensions.Diagnostics.HealthChecks.HealthCheckContext()).GetAwaiter().GetResult();
            assert(dbHealthRes.Status == Microsoft.Extensions.Diagnostics.HealthChecks.HealthStatus.Healthy, "Ops P1: SqliteHealthCheck reports Healthy");

            byte[] jsonBytes = exportService.ExportClassroomJson(report);
            string jsonText = Encoding.UTF8.GetString(jsonBytes);
            assert(jsonText.Contains("5-A Python Kodlama") && jsonText.Contains("ali_kodcu"), "LMS: JSON export includes classroom and student analytics");

            // 7. New Teacher Features: Settings, Announcement, Homework Target, Join Lock, Code Regeneration, Student Detail, Bulk Certs, Badges, Reset & Remove
            var setRes = classroomService.UpdateSettings(classroom.Id, teacher1Id, new ClassroomSettingsInputDto
            {
                AnnouncementText = "Bugün if girintisine dikkat!",
                TargetStartTask = 1,
                TargetEndTask = 1,
                TargetDueDate = "2026-12-31",
                IsJoinOpen = false,
                ShowLeaderboard = true
            });
            assert(setRes.Success, "LMS: Classroom settings (announcement, target, join lock, leaderboard) saved");

            var joinWhileClosed = studentService.JoinOrResume(classroom.JoinCode, "yeni_ogrenci", "5. Sınıf", "1111");
            assert(!joinWhileClosed.Success, "LMS: New student blocked when IsJoinOpen is false");
            var existingWhileClosed = studentService.JoinOrResume(classroom.JoinCode, "ali_kodcu", "5. Sınıf", "1453");
            assert(existingWhileClosed.Success && existingWhileClosed.Data!.AnnouncementText == "Bugün if girintisine dikkat!", "LMS: Existing student can resume when join is closed and receives announcement");

            var updatedReport = analyticsService.BuildClassroomReport(classroom.Id, teacher1Id)!;
            assert(updatedReport.TargetCompletedStudentCount == 1, "LMS: Target completion count accurate");
            assert(updatedReport.ChapterComparison.Chapter1AvgPercent > 0, "LMS: Chapter comparison averages computed");
            assert(updatedReport.Badges.ShowLeaderboard && updatedReport.Badges.Awards.Count > 0, "LMS: Positive badge awards generated");
            assert(updatedReport.Students.First(s => s.StudentId == aliId).TaskStatusMap[1] == "done", "LMS: Heatmap marks completed task as done");
            assert(updatedReport.Students.First(s => s.StudentId == zeynepId).TaskStatusMap[2] == "struggling", "LMS: Heatmap marks 3+ error task as struggling");

            var studentDetail = analyticsService.BuildStudentDetail(aliId, teacher1Id);
            assert(studentDetail != null && studentDetail.Tasks.Count == 50 && studentDetail.Tasks[0].IsCompleted, "LMS: StudentDetail returns all 50 tasks with progress");

            var bulkCerts = analyticsService.BuildBulkCertificates(classroom.Id, teacher1Id);
            assert(bulkCerts != null && bulkCerts.Count == 2, "LMS: BulkCertificates returns certificates for all students");

            string oldCode = classroom.JoinCode;
            var regen = classroomService.RegenerateJoinCode(classroom.Id, teacher1Id);
            assert(regen.Success && !string.IsNullOrEmpty(regen.Data) && regen.Data != oldCode, "LMS: JoinCode regenerates cleanly");

            assert(classroomService.ResetStudentProgress(classroom.Id, aliId, teacher1Id), "LMS: ResetStudentProgress clears student progress");
            assert(studentService.GetStudentState(aliId)!.CompletedTaskIds.Count == 0, "LMS: Student has 0 completed tasks after reset");
            assert(classroomService.RemoveStudent(classroom.Id, zeynepId, teacher1Id), "LMS: RemoveStudent removes student from classroom");
            assert(analyticsService.BuildClassroomReport(classroom.Id, teacher1Id)!.StudentCount == 1, "LMS: Student count drops after removal");

            // 8. Classroom Deletion & Static Assets Check
            assert(classroomService.DeleteClassroom(classroom.Id, teacher1Id), "LMS: Owner can delete classroom");
            assert(classroomService.GetOwnedClassroom(classroom.Id, teacher1Id) == null, "LMS: Deleted classroom is gone");

            string cwd = Directory.GetCurrentDirectory();
            string root = Directory.Exists(Path.Combine(cwd, "Views"))
                ? cwd
                : Path.Combine(cwd, "src", "ProjectA.Web");
            assert(File.Exists(Path.Combine(root, "Views", "Teacher", "Login.cshtml")), "LMS: Views/Teacher/Login.cshtml exists");
            assert(File.Exists(Path.Combine(root, "Views", "Teacher", "Register.cshtml")), "LMS: Views/Teacher/Register.cshtml exists");
            assert(File.Exists(Path.Combine(root, "Views", "Teacher", "Dashboard.cshtml")), "LMS: Views/Teacher/Dashboard.cshtml exists");
            assert(File.Exists(Path.Combine(root, "Views", "Teacher", "ClassroomDetail.cshtml")), "LMS: Views/Teacher/ClassroomDetail.cshtml exists");
            assert(File.Exists(Path.Combine(root, "Views", "Teacher", "StudentDetail.cshtml")), "LMS: Views/Teacher/StudentDetail.cshtml exists");
            assert(File.Exists(Path.Combine(root, "Views", "Teacher", "BulkCertificates.cshtml")), "LMS: Views/Teacher/BulkCertificates.cshtml exists");
            assert(File.Exists(Path.Combine(root, "Views", "Teacher", "Leaderboard.cshtml")), "LMS: Views/Teacher/Leaderboard.cshtml exists");
            assert(File.Exists(Path.Combine(root, "Views", "Teacher", "PrintableReport.cshtml")), "LMS: Views/Teacher/PrintableReport.cshtml exists");
            assert(File.Exists(Path.Combine(root, "Views", "Teacher", "Certificate.cshtml")), "LMS: Views/Teacher/Certificate.cshtml exists");
            assert(File.Exists(Path.Combine(root, "Views", "StudentJoin", "Index.cshtml")), "LMS: Views/StudentJoin/Index.cshtml exists");
            assert(File.Exists(Path.Combine(root, "wwwroot", "css", "teacher-panel.css")), "LMS: wwwroot/css/teacher-panel.css exists");
            assert(File.Exists(Path.Combine(root, "wwwroot", "js", "qr-generator.js")), "LMS: wwwroot/js/qr-generator.js exists");
            assert(File.Exists(Path.Combine(root, "wwwroot", "js", "teacher-actions.js")), "Security P0: wwwroot/js/teacher-actions.js exists");
            assert(File.Exists(Path.Combine(root, "wwwroot", "js", "teacher-live.js")), "LMS: wwwroot/js/teacher-live.js exists");
            assert(File.Exists(Path.Combine(root, "wwwroot", "js", "student-telemetry.js")), "LMS: wwwroot/js/student-telemetry.js exists");
            string detailRazor = File.ReadAllText(Path.Combine(root, "Views", "Teacher", "ClassroomDetail.cshtml"));
            assert(!detailRazor.Contains("onsubmit=\"return confirm("), "Security P0: ClassroomDetail.cshtml has zero inline onsubmit confirm XSS vectors");
        }
        finally
        {
            SqliteConnection.ClearAllPools();
            TryDelete(tempDbPath);
            TryDelete(tempDbPath + "-wal");
            TryDelete(tempDbPath + "-shm");
        }
    }

    private static void TryDelete(string path)
    {
        try
        {
            if (File.Exists(path)) File.Delete(path);
        }
        catch
        {
            // Ignore temp cleanup race
        }
    }
}
