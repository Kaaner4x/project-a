namespace project_a.Services.DTOs;

public sealed class ClassroomSettingsInputDto
{
    public string AnnouncementText { get; set; } = string.Empty;
    public int TargetStartTask { get; set; } = 1;
    public int TargetEndTask { get; set; } = 0;
    public string? TargetDueDate { get; set; }
    public bool IsJoinOpen { get; set; } = true;
    public bool ShowLeaderboard { get; set; } = false;
}

public sealed class ChapterComparisonDto
{
    public double Chapter1AvgPercent { get; init; }
    public double Chapter2AvgPercent { get; init; }
    public double Chapter3AvgPercent { get; init; }
    public int TotalSyntaxErrors { get; init; }
    public int TotalLogicErrors { get; init; }
    public int TotalHints { get; init; }
}

public sealed class BadgeAwardDto
{
    public string Icon { get; init; } = string.Empty;
    public string Title { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public string WinnerName { get; init; } = string.Empty;
    public string WinnerGrade { get; init; } = string.Empty;
    public string MetricText { get; init; } = string.Empty;
}

public sealed class ClassroomBadgesDto
{
    public int ClassroomId { get; init; }
    public string ClassroomName { get; init; } = string.Empty;
    public bool ShowLeaderboard { get; init; }
    public IReadOnlyList<BadgeAwardDto> Awards { get; init; } = Array.Empty<BadgeAwardDto>();
    public IReadOnlyList<StudentSummaryDto> TopProgress { get; init; } = Array.Empty<StudentSummaryDto>();
}

public sealed class StudentTaskDetailRowDto
{
    public int TaskId { get; init; }
    public int ChapterId { get; init; }
    public string Title { get; init; } = string.Empty;
    public string Concept { get; init; } = string.Empty;
    public bool IsCompleted { get; init; }
    public int AttemptCount { get; init; }
    public int SyntaxErrorCount { get; init; }
    public int LogicErrorCount { get; init; }
    public int HintCount { get; init; }
    public int TimeSpentSeconds { get; init; }
    public DateTime? CompletedAtUtc { get; init; }
    public DateTime? UpdatedAtUtc { get; init; }
    public string StatusCode { get; init; } = "none"; // done | struggling | trying | none
}

public sealed class StudentDetailDto
{
    public int ClassroomId { get; init; }
    public string ClassroomName { get; init; } = string.Empty;
    public StudentSummaryDto Summary { get; init; } = new();
    public IReadOnlyList<StudentTaskDetailRowDto> Tasks { get; init; } = Array.Empty<StudentTaskDetailRowDto>();
}
