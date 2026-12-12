using ProjectA.Data.Repositories.Abstractions;
using ProjectA.Domain.Entities;
using ProjectA.Services.Abstractions;
using ProjectA.Services.DTOs;

namespace ProjectA.Services.Implementations;

public sealed class ClassroomAnalyticsService : IClassroomAnalyticsService
{
    private readonly IClassroomRepository _classrooms;
    private readonly ITeacherRepository _teachers;
    private readonly IStudentRepository _students;
    private readonly IStudentProgressRepository _progress;
    private readonly IPythonTaskRepository _pythonTasks;

    public ClassroomAnalyticsService(
        IClassroomRepository classrooms,
        ITeacherRepository teachers,
        IStudentRepository students,
        IStudentProgressRepository progress,
        IPythonTaskRepository pythonTasks)
    {
        _classrooms = classrooms;
        _teachers = teachers;
        _students = students;
        _progress = progress;
        _pythonTasks = pythonTasks;
    }

    public ClassroomDetailDto? BuildClassroomReport(int classroomId, int teacherId)
    {
        var classroom = _classrooms.GetById(classroomId);
        if (classroom == null || classroom.TeacherId != teacherId) return null;

        var teacher = _teachers.GetById(teacherId);
        var students = _students.GetByClassroomId(classroomId);
        var allStats = _progress.GetByClassroomId(classroomId);
        int totalCurriculumTasks = _pythonTasks.GetTotalTaskCount();

        var statsByStudent = allStats.GroupBy(s => s.StudentId).ToDictionary(g => g.Key, g => g.ToList());
        var studentSummaries = new List<StudentSummaryDto>();

        foreach (var st in students)
        {
            var stStats = statsByStudent.TryGetValue(st.Id, out var found) ? found : new();
            int completed = stStats.Count(x => x.IsCompleted);
            int ch1 = stStats.Count(x => x.IsCompleted && x.TaskId >= 1 && x.TaskId <= 15);
            int ch2 = stStats.Count(x => x.IsCompleted && x.TaskId >= 16 && x.TaskId <= 30);
            int ch3 = stStats.Count(x => x.IsCompleted && x.TaskId >= 31 && x.TaskId <= 50);
            int attempts = stStats.Sum(x => x.AttemptCount);
            int synErr = stStats.Sum(x => x.SyntaxErrorCount);
            int logErr = stStats.Sum(x => x.LogicErrorCount);
            int hints = stStats.Sum(x => x.HintCount);
            int totalSec = stStats.Sum(x => x.TimeSpentSeconds);

            string cert = ResolveCertificateLevel(ch1, ch2, ch3, completed, totalCurriculumTasks);
            int totalErrors = synErr + logErr;
            bool needsAttention = (totalErrors >= 8 && completed < 10)
                || (hints >= 6)
                || (attempts >= 12 && completed < Math.Max(1, attempts / 4));

            string attentionReason = string.Empty;
            if (needsAttention)
            {
                if (synErr > logErr && synErr >= 4)
                    attentionReason = $"Sözdizimi hatalarında zorlanıyor ({synErr} hata)";
                else if (hints >= 6)
                    attentionReason = $"Yüksek ipucu kullanımı ({hints} ipucu)";
                else
                    attentionReason = $"Yüksek hata oranı ({totalErrors} hata / {completed} tamamlanan)";
            }

            bool isOnlineNow = (DateTime.UtcNow - st.LastActiveAtUtc).TotalMinutes <= 5;
            int lastTaskId = stStats.OrderByDescending(x => x.UpdatedAtUtc).Select(x => x.TaskId).FirstOrDefault();

            var statusMap = new Dictionary<int, string>();
            foreach (var ts in stStats)
            {
                int errs = ts.SyntaxErrorCount + ts.LogicErrorCount;
                if (ts.IsCompleted) statusMap[ts.TaskId] = "done";
                else if (errs >= 3) statusMap[ts.TaskId] = "struggling";
                else if (ts.AttemptCount > 0 || errs > 0 || ts.HintCount > 0) statusMap[ts.TaskId] = "trying";
            }

            bool hasTarget = classroom.TargetEndTask >= classroom.TargetStartTask && classroom.TargetEndTask > 0;
            int targetTotal = hasTarget ? (classroom.TargetEndTask - classroom.TargetStartTask + 1) : 0;
            int targetDone = hasTarget
                ? stStats.Count(x => x.IsCompleted && x.TaskId >= classroom.TargetStartTask && x.TaskId <= classroom.TargetEndTask)
                : 0;
            bool targetCompleted = hasTarget && targetDone >= targetTotal;

            studentSummaries.Add(new StudentSummaryDto
            {
                StudentId = st.Id,
                FullName = st.FullName,
                GradeSection = st.GradeSection,
                CompletedCount = completed,
                TotalTasks = totalCurriculumTasks,
                Chapter1Completed = ch1,
                Chapter2Completed = ch2,
                Chapter3Completed = ch3,
                TotalAttempts = attempts,
                TotalSyntaxErrors = synErr,
                TotalLogicErrors = logErr,
                TotalHints = hints,
                TotalTimeSeconds = totalSec,
                LastActiveAtUtc = st.LastActiveAtUtc,
                CertificateLevel = cert,
                NeedsAttention = needsAttention,
                AttentionReason = attentionReason,
                IsOnlineNow = isOnlineNow,
                LastTaskId = lastTaskId,
                TargetCompleted = targetCompleted,
                TargetDoneCount = targetDone,
                TargetTotalCount = targetTotal,
                TaskStatusMap = statusMap,
                TaskStats = stStats
            });
        }

        // Top 5 Struggling Tasks across the classroom
        var strugglingTasks = allStats
            .GroupBy(s => s.TaskId)
            .Select(g =>
            {
                var taskMeta = _pythonTasks.GetTaskById(g.Key);
                int errs = g.Sum(x => x.SyntaxErrorCount + x.LogicErrorCount);
                int hints = g.Sum(x => x.HintCount);
                return new StrugglingTaskDto
                {
                    TaskId = g.Key,
                    TaskTitle = taskMeta?.Title ?? $"Görev {g.Key}",
                    ChapterId = taskMeta?.ChapterId ?? 1,
                    TotalErrors = errs,
                    TotalHints = hints,
                    AttemptCount = g.Sum(x => x.AttemptCount),
                    StudentCount = g.Select(x => x.StudentId).Distinct().Count()
                };
            })
            .Where(t => t.TotalErrors > 0 || t.TotalHints > 0)
            .OrderByDescending(t => t.TotalErrors * 2 + t.TotalHints)
            .Take(5)
            .ToList();

        double avgProgress = studentSummaries.Count > 0
            ? Math.Round(studentSummaries.Average(s => s.ProgressPercent), 1)
            : 0;

        var chapterComparison = new ChapterComparisonDto
        {
            Chapter1AvgPercent = studentSummaries.Count > 0 ? Math.Round(studentSummaries.Average(s => s.Chapter1Completed * 100.0 / 15.0), 1) : 0,
            Chapter2AvgPercent = studentSummaries.Count > 0 ? Math.Round(studentSummaries.Average(s => s.Chapter2Completed * 100.0 / 15.0), 1) : 0,
            Chapter3AvgPercent = studentSummaries.Count > 0 ? Math.Round(studentSummaries.Average(s => s.Chapter3Completed * 100.0 / 20.0), 1) : 0,
            TotalSyntaxErrors = studentSummaries.Sum(s => s.TotalSyntaxErrors),
            TotalLogicErrors = studentSummaries.Sum(s => s.TotalLogicErrors),
            TotalHints = studentSummaries.Sum(s => s.TotalHints)
        };

        var badges = BuildBadgesFromSummaries(classroom, studentSummaries);

        return new ClassroomDetailDto
        {
            Classroom = classroom,
            TeacherName = teacher?.FullName ?? "Eğitmen",
            StudentCount = studentSummaries.Count,
            AverageProgressPercent = avgProgress,
            TotalCompletedTasks = studentSummaries.Sum(s => s.CompletedCount),
            TotalTimeMinutes = (int)Math.Round(studentSummaries.Sum(s => s.TotalTimeSeconds) / 60.0),
            Students = studentSummaries,
            TopStrugglingTasks = strugglingTasks,
            StudentsNeedingAttention = studentSummaries.Where(s => s.NeedsAttention).Take(6).ToList(),
            ChapterComparison = chapterComparison,
            Badges = badges,
            OnlineStudentCount = studentSummaries.Count(s => s.IsOnlineNow),
            TargetCompletedStudentCount = studentSummaries.Count(s => s.TargetCompleted)
        };
    }

    public StudentDetailDto? BuildStudentDetail(int studentId, int teacherId)
    {
        var student = _students.GetById(studentId);
        if (student == null) return null;

        var classroom = _classrooms.GetById(student.ClassroomId);
        if (classroom == null || classroom.TeacherId != teacherId) return null;

        var stStats = _progress.GetByStudentId(studentId);
        int totalCurriculumTasks = _pythonTasks.GetTotalTaskCount();

        int completed = stStats.Count(x => x.IsCompleted);
        int ch1 = stStats.Count(x => x.IsCompleted && x.TaskId >= 1 && x.TaskId <= 15);
        int ch2 = stStats.Count(x => x.IsCompleted && x.TaskId >= 16 && x.TaskId <= 30);
        int ch3 = stStats.Count(x => x.IsCompleted && x.TaskId >= 31 && x.TaskId <= 50);
        int attempts = stStats.Sum(x => x.AttemptCount);
        int synErr = stStats.Sum(x => x.SyntaxErrorCount);
        int logErr = stStats.Sum(x => x.LogicErrorCount);
        int hints = stStats.Sum(x => x.HintCount);
        int totalSec = stStats.Sum(x => x.TimeSpentSeconds);
        int totalErrors = synErr + logErr;
        bool needsAttention = (totalErrors >= 8 && completed < 10)
            || (hints >= 6)
            || (attempts >= 12 && completed < Math.Max(1, attempts / 4));

        string attentionReason = string.Empty;
        if (needsAttention)
        {
            if (synErr > logErr && synErr >= 4)
                attentionReason = $"Sözdizimi hatalarında zorlanıyor ({synErr} hata)";
            else if (hints >= 6)
                attentionReason = $"Yüksek ipucu kullanımı ({hints} ipucu)";
            else
                attentionReason = $"Yüksek hata oranı ({totalErrors} hata / {completed} tamamlanan)";
        }

        var summary = new StudentSummaryDto
        {
            StudentId = student.Id,
            FullName = student.FullName,
            GradeSection = student.GradeSection,
            CompletedCount = completed,
            TotalTasks = totalCurriculumTasks,
            Chapter1Completed = ch1,
            Chapter2Completed = ch2,
            Chapter3Completed = ch3,
            TotalAttempts = attempts,
            TotalSyntaxErrors = synErr,
            TotalLogicErrors = logErr,
            TotalHints = hints,
            TotalTimeSeconds = totalSec,
            LastActiveAtUtc = student.LastActiveAtUtc,
            CertificateLevel = ResolveCertificateLevel(ch1, ch2, ch3, completed, totalCurriculumTasks),
            NeedsAttention = needsAttention,
            AttentionReason = attentionReason,
            IsOnlineNow = (DateTime.UtcNow - student.LastActiveAtUtc).TotalMinutes <= 5,
            LastTaskId = stStats.OrderByDescending(x => x.UpdatedAtUtc).Select(x => x.TaskId).FirstOrDefault(),
            TaskStats = stStats
        };

        var statsByTask = stStats.ToDictionary(s => s.TaskId);
        var allTasks = _pythonTasks.GetAllTasks();
        var rows = new List<StudentTaskDetailRowDto>(allTasks.Count);

        foreach (var task in allTasks)
        {
            statsByTask.TryGetValue(task.Id, out var st);
            int syn = st?.SyntaxErrorCount ?? 0;
            int log = st?.LogicErrorCount ?? 0;
            bool done = st?.IsCompleted ?? false;
            string code = done ? "done"
                : (syn + log >= 3 ? "struggling"
                : ((st?.AttemptCount ?? 0) > 0 || syn + log > 0 || (st?.HintCount ?? 0) > 0 ? "trying" : "none"));

            rows.Add(new StudentTaskDetailRowDto
            {
                TaskId = task.Id,
                ChapterId = task.ChapterId,
                Title = task.Title,
                Concept = task.Concept,
                IsCompleted = done,
                AttemptCount = st?.AttemptCount ?? 0,
                SyntaxErrorCount = syn,
                LogicErrorCount = log,
                HintCount = st?.HintCount ?? 0,
                TimeSpentSeconds = st?.TimeSpentSeconds ?? 0,
                CompletedAtUtc = st?.CompletedAtUtc,
                UpdatedAtUtc = st?.UpdatedAtUtc,
                StatusCode = code
            });
        }

        return new StudentDetailDto
        {
            ClassroomId = classroom.Id,
            ClassroomName = classroom.Name,
            Summary = summary,
            Tasks = rows
        };
    }

    public IReadOnlyList<CertificateDto>? BuildBulkCertificates(int classroomId, int teacherId)
    {
        var report = BuildClassroomReport(classroomId, teacherId);
        if (report == null) return null;

        var list = new List<CertificateDto>(report.Students.Count);
        foreach (var s in report.Students)
        {
            string title = string.IsNullOrEmpty(s.CertificateLevel)
                ? "Python Kodlama Katılım Belgesi"
                : s.CertificateLevel;
            list.Add(new CertificateDto
            {
                StudentName = s.FullName,
                GradeSection = s.GradeSection,
                ClassroomName = report.Classroom.Name,
                TeacherName = report.TeacherName,
                AchievementTitle = title,
                CompletedCount = s.CompletedCount,
                TotalTasks = s.TotalTasks,
                IssuedAtUtc = DateTime.UtcNow
            });
        }
        return list;
    }

    public ClassroomBadgesDto? BuildClassroomBadges(int classroomId, int teacherId)
    {
        var report = BuildClassroomReport(classroomId, teacherId);
        return report?.Badges;
    }

    private static ClassroomBadgesDto BuildBadgesFromSummaries(Classroom classroom, IReadOnlyList<StudentSummaryDto> students)
    {
        var awards = new List<BadgeAwardDto>();

        var topProgress = students
            .Where(s => s.CompletedCount > 0)
            .OrderByDescending(s => s.CompletedCount)
            .ThenBy(s => s.TotalSyntaxErrors + s.TotalLogicErrors)
            .FirstOrDefault();
        if (topProgress != null)
        {
            awards.Add(new BadgeAwardDto
            {
                Icon = "🏆",
                Title = "Kodlama Lideri",
                Description = "Sınıfta en fazla görevi tamamlayan öğrenci",
                WinnerName = topProgress.FullName,
                WinnerGrade = topProgress.GradeSection,
                MetricText = $"{topProgress.CompletedCount} / {topProgress.TotalTasks} görev"
            });
        }

        var zeroHintMaster = students
            .Where(s => s.CompletedCount >= 3 && s.TotalHints == 0)
            .OrderByDescending(s => s.CompletedCount)
            .FirstOrDefault();
        if (zeroHintMaster != null)
        {
            awards.Add(new BadgeAwardDto
            {
                Icon = "🧠",
                Title = "Kendi Başına Keşfeden",
                Description = "Hiç ipucu kullanmadan en çok görev geçen öğrenci",
                WinnerName = zeroHintMaster.FullName,
                WinnerGrade = zeroHintMaster.GradeSection,
                MetricText = $"{zeroHintMaster.CompletedCount} görev • 0 ipucu"
            });
        }

        var cleanCoder = students
            .Where(s => s.CompletedCount >= 3)
            .OrderBy(s => (double)(s.TotalSyntaxErrors + s.TotalLogicErrors) / Math.Max(1, s.CompletedCount))
            .ThenByDescending(s => s.CompletedCount)
            .FirstOrDefault();
        if (cleanCoder != null)
        {
            awards.Add(new BadgeAwardDto
            {
                Icon = "✨",
                Title = "Temiz Kod Ustası",
                Description = "Görev başına en düşük hata oranıyla ilerleyen öğrenci",
                WinnerName = cleanCoder.FullName,
                WinnerGrade = cleanCoder.GradeSection,
                MetricText = $"{cleanCoder.TotalSyntaxErrors + cleanCoder.TotalLogicErrors} hata / {cleanCoder.CompletedCount} görev"
            });
        }

        var fastestCoder = students
            .Where(s => s.CompletedCount >= 3 && s.TotalTimeSeconds > 0)
            .OrderBy(s => (double)s.TotalTimeSeconds / s.CompletedCount)
            .FirstOrDefault();
        if (fastestCoder != null)
        {
            int avgSec = (int)Math.Round((double)fastestCoder.TotalTimeSeconds / fastestCoder.CompletedCount);
            awards.Add(new BadgeAwardDto
            {
                Icon = "⚡",
                Title = "Hızlı Kodcu",
                Description = "Görev başına ortalama en kısa çözüm süresi",
                WinnerName = fastestCoder.FullName,
                WinnerGrade = fastestCoder.GradeSection,
                MetricText = $"Ort. {avgSec} sn / görev"
            });
        }

        return new ClassroomBadgesDto
        {
            ClassroomId = classroom.Id,
            ClassroomName = classroom.Name,
            ShowLeaderboard = classroom.ShowLeaderboard,
            Awards = awards,
            TopProgress = students
                .OrderByDescending(s => s.CompletedCount)
                .ThenBy(s => s.TotalSyntaxErrors + s.TotalLogicErrors)
                .Take(10)
                .ToList()
        };
    }

    public CertificateDto? BuildStudentCertificate(int studentId, int teacherId)
    {
        var student = _students.GetById(studentId);
        if (student == null) return null;

        var classroom = _classrooms.GetById(student.ClassroomId);
        if (classroom == null || classroom.TeacherId != teacherId) return null;

        var teacher = _teachers.GetById(teacherId);
        var stats = _progress.GetByStudentId(studentId);
        int totalTasks = _pythonTasks.GetTotalTaskCount();
        int completed = stats.Count(x => x.IsCompleted);
        int ch1 = stats.Count(x => x.IsCompleted && x.TaskId >= 1 && x.TaskId <= 15);
        int ch2 = stats.Count(x => x.IsCompleted && x.TaskId >= 16 && x.TaskId <= 30);
        int ch3 = stats.Count(x => x.IsCompleted && x.TaskId >= 31 && x.TaskId <= 50);

        string title = ResolveCertificateLevel(ch1, ch2, ch3, completed, totalTasks);
        if (string.IsNullOrEmpty(title))
        {
            title = "Python Kodlama Katılım Belgesi";
        }

        return new CertificateDto
        {
            StudentName = student.FullName,
            GradeSection = student.GradeSection,
            ClassroomName = classroom.Name,
            TeacherName = teacher?.FullName ?? "Eğitmen",
            AchievementTitle = title,
            CompletedCount = completed,
            TotalTasks = totalTasks,
            IssuedAtUtc = DateTime.UtcNow
        };
    }

    private static string ResolveCertificateLevel(int ch1, int ch2, int ch3, int completed, int total)
    {
        if (completed >= total) return "Büyük Python Ustası Sertifikası (50/50)";
        if (ch3 >= 20) return "if + for Ustalık Sertifikası";
        if (ch2 >= 15) return "Python Döngüler (for) Başarı Sertifikası";
        if (ch1 >= 15) return "Python Koşullar (if) Başarı Sertifikası";
        return string.Empty;
    }
}
