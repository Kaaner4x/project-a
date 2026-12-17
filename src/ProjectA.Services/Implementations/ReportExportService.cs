using System.Text;
using System.Text.Json;
using ProjectA.Services.Abstractions;
using ProjectA.Services.DTOs;

namespace ProjectA.Services.Implementations;

public sealed class ReportExportService : IReportExportService
{
    public byte[] ExportClassroomCsv(ClassroomDetailDto report)
    {
        var sb = new StringBuilder();
        sb.AppendLine("Kullanıcı Adı;Sınıf;Tamamlanan Görev;İlerleme %;1. Bölüm (Karar Kavşağı);2. Bölüm (Ritim Köprüsü);3. Bölüm (Ustalık Kalesi);Toplam Deneme;Sözdizimi Hatası;Mantık Hatası;İpucu Sayısı;Süre (dk);Durum;Sertifika;Son Aktivite (UTC)");

        foreach (var s in report.Students)
        {
            string mins = Math.Round(s.TotalTimeSeconds / 60.0, 1).ToString(System.Globalization.CultureInfo.InvariantCulture);
            string status = s.NeedsAttention ? $"Destek Gerekli ({s.AttentionReason})" : "Normal";
            sb.AppendLine(string.Join(';', new[]
            {
                EscapeCsv(s.FullName),
                EscapeCsv(s.GradeSection),
                $"{s.CompletedCount}/{s.TotalTasks}",
                $"%{s.ProgressPercent}",
                $"{s.Chapter1Completed}/{s.TotalTasks}",
                $"{s.Chapter2Completed}/0",
                $"{s.Chapter3Completed}/0",
                s.TotalAttempts.ToString(),
                s.TotalSyntaxErrors.ToString(),
                s.TotalLogicErrors.ToString(),
                s.TotalHints.ToString(),
                mins,
                EscapeCsv(status),
                EscapeCsv(string.IsNullOrEmpty(s.CertificateLevel) ? "-" : s.CertificateLevel),
                s.LastActiveAtUtc.ToString("yyyy-MM-dd HH:mm")
            }));
        }

        // UTF-8 BOM so Microsoft Excel opens Turkish characters flawlessly
        var preamble = Encoding.UTF8.GetPreamble();
        var body = Encoding.UTF8.GetBytes(sb.ToString());
        var result = new byte[preamble.Length + body.Length];
        Buffer.BlockCopy(preamble, 0, result, 0, preamble.Length);
        Buffer.BlockCopy(body, 0, result, preamble.Length, body.Length);
        return result;
    }

    public byte[] ExportClassroomJson(ClassroomDetailDto report)
    {
        var payload = new
        {
            exportedAtUtc = DateTime.UtcNow,
            classroom = new
            {
                report.Classroom.Id,
                report.Classroom.Name,
                report.Classroom.JoinCode,
                report.Classroom.MaxUnlockedChapter,
                report.TeacherName,
                report.StudentCount,
                report.AverageProgressPercent,
                report.TotalCompletedTasks,
                report.TotalTimeMinutes
            },
            topStrugglingTasks = report.TopStrugglingTasks,
            students = report.Students.Select(s => new
            {
                s.StudentId,
                s.FullName,
                s.GradeSection,
                s.CompletedCount,
                s.TotalTasks,
                s.ProgressPercent,
                chapters = new { ch1 = s.Chapter1Completed, ch2 = s.Chapter2Completed, ch3 = s.Chapter3Completed },
                s.TotalAttempts,
                s.TotalSyntaxErrors,
                s.TotalLogicErrors,
                s.TotalHints,
                s.TotalTimeSeconds,
                s.NeedsAttention,
                s.AttentionReason,
                s.CertificateLevel,
                s.LastActiveAtUtc
            })
        };

        var json = JsonSerializer.Serialize(payload, new JsonSerializerOptions { WriteIndented = true });
        return Encoding.UTF8.GetBytes(json);
    }

    private static string EscapeCsv(string value)
    {
        if (string.IsNullOrEmpty(value)) return "";

        string trimmedStart = value.TrimStart();
        if (trimmedStart.Length > 0 && (trimmedStart[0] == '=' || trimmedStart[0] == '+' || trimmedStart[0] == '-' || trimmedStart[0] == '@' || value[0] == '\t' || value[0] == '\r'))
        {
            value = "'" + value;
        }

        if (value.Contains(';') || value.Contains('"') || value.Contains('\n') || value.Contains('\r') || value.StartsWith('\''))
        {
            return $"\"{value.Replace("\"", "\"\"")}\"";
        }
        return value;
    }
}
