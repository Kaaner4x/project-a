namespace project_a.Domain.Entities;

public sealed class Classroom
{
    public int Id { get; set; }
    public int TeacherId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string JoinCode { get; set; } = string.Empty;
    public int MaxUnlockedChapter { get; set; } = 3;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public string AnnouncementText { get; set; } = string.Empty;
    public int TargetStartTask { get; set; } = 1;
    public int TargetEndTask { get; set; } = 0; // 0 = aktif hedef yok
    public DateTime? TargetDueDateUtc { get; set; }
    public bool IsJoinOpen { get; set; } = true;
    public bool ShowLeaderboard { get; set; } = false;
}
