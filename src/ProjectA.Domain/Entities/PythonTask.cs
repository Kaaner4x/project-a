namespace ProjectA.Domain.Entities;

public sealed class PythonTask
{
    public int Id { get; set; }
    public string Slug { get; set; } = string.Empty;
    public int ChapterId { get; set; }
    public string ChapterTitle { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Concept { get; set; } = string.Empty;
    public string Instruction { get; set; } = string.Empty;
    public string Hint { get; set; } = string.Empty;
    public string Icon { get; set; } = "🐍";
    public int PreviousId { get; set; }
    public int NextId { get; set; }
    public string PreviousSlug { get; set; } = string.Empty;
    public string NextSlug { get; set; } = string.Empty;
}
