namespace ProjectA.Domain.Entities;

/// <summary>
/// Pure domain entity representing a single interactive Python fill-in-the-blank coding task (Tasks 1-50).
/// </summary>
public sealed class PythonTask
{
    public int Id { get; set; }
    public int ChapterId { get; set; }
    public string ChapterTitle { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Concept { get; set; } = string.Empty;
    public string Instruction { get; set; } = string.Empty;
    public string Hint { get; set; } = string.Empty;
    public string Icon { get; set; } = "🐍";
    public int PreviousId { get; set; }
    public int NextId { get; set; }
}
