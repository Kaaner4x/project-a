namespace project_a.Models;

public sealed record ChapterModel(
    int Id,
    string Title,
    string BiomeKey,
    string BiomeName,
    string Description
);
