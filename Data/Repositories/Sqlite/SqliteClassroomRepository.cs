using System.Globalization;
using Microsoft.Data.Sqlite;
using project_a.Data.Repositories.Abstractions;
using project_a.Data.Sqlite;
using project_a.Domain.Entities;

namespace project_a.Data.Repositories.Sqlite;

public sealed class SqliteClassroomRepository : IClassroomRepository
{
    private readonly ISqliteConnectionFactory _factory;

    public SqliteClassroomRepository(ISqliteConnectionFactory factory)
    {
        _factory = factory;
        _factory.EnsureDatabaseInitialized();
    }

    private const string SelectColumns =
        "Id, TeacherId, Name, JoinCode, MaxUnlockedChapter, IsActive, CreatedAtUtc, AnnouncementText, TargetStartTask, TargetEndTask, TargetDueDateUtc, IsJoinOpen, ShowLeaderboard";

    public IReadOnlyList<Classroom> GetByTeacherId(int teacherId)
    {
        var list = new List<Classroom>();
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = $"""
            SELECT {SelectColumns}
            FROM Classrooms
            WHERE TeacherId = $teacherId AND IsActive = 1
            ORDER BY Id DESC;
            """;
        cmd.Parameters.AddWithValue("$teacherId", teacherId);
        using var reader = cmd.ExecuteReader();
        while (reader.Read()) list.Add(Map(reader));
        return list;
    }

    public Classroom? GetById(int id)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = $"SELECT {SelectColumns} FROM Classrooms WHERE Id = $id LIMIT 1;";
        cmd.Parameters.AddWithValue("$id", id);
        using var reader = cmd.ExecuteReader();
        return reader.Read() ? Map(reader) : null;
    }

    public Classroom? GetByJoinCode(string joinCode)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = $"SELECT {SelectColumns} FROM Classrooms WHERE JoinCode = $code AND IsActive = 1 LIMIT 1;";
        cmd.Parameters.AddWithValue("$code", joinCode.Trim().ToUpperInvariant());
        using var reader = cmd.ExecuteReader();
        return reader.Read() ? Map(reader) : null;
    }

    public Classroom Create(Classroom classroom)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO Classrooms
                (TeacherId, Name, JoinCode, MaxUnlockedChapter, IsActive, CreatedAtUtc, AnnouncementText, TargetStartTask, TargetEndTask, TargetDueDateUtc, IsJoinOpen, ShowLeaderboard)
            VALUES
                ($teacherId, $name, $code, $maxCh, 1, $created, $ann, $tStart, $tEnd, $tDue, $joinOpen, $showLb);
            SELECT last_insert_rowid();
            """;
        cmd.Parameters.AddWithValue("$teacherId", classroom.TeacherId);
        cmd.Parameters.AddWithValue("$name", classroom.Name.Trim());
        cmd.Parameters.AddWithValue("$code", classroom.JoinCode.Trim().ToUpperInvariant());
        cmd.Parameters.AddWithValue("$maxCh", Math.Clamp(classroom.MaxUnlockedChapter, 1, 3));
        cmd.Parameters.AddWithValue("$created", classroom.CreatedAtUtc.ToString("O", CultureInfo.InvariantCulture));
        cmd.Parameters.AddWithValue("$ann", (classroom.AnnouncementText ?? string.Empty).Trim());
        cmd.Parameters.AddWithValue("$tStart", Math.Clamp(classroom.TargetStartTask, 1, 50));
        cmd.Parameters.AddWithValue("$tEnd", Math.Clamp(classroom.TargetEndTask, 0, 50));
        cmd.Parameters.AddWithValue("$tDue", classroom.TargetDueDateUtc.HasValue ? classroom.TargetDueDateUtc.Value.ToString("O", CultureInfo.InvariantCulture) : DBNull.Value);
        cmd.Parameters.AddWithValue("$joinOpen", classroom.IsJoinOpen ? 1 : 0);
        cmd.Parameters.AddWithValue("$showLb", classroom.ShowLeaderboard ? 1 : 0);
        classroom.Id = Convert.ToInt32(cmd.ExecuteScalar());
        return classroom;
    }

    public bool UpdateMaxUnlockedChapter(int classroomId, int teacherId, int maxChapter)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "UPDATE Classrooms SET MaxUnlockedChapter = $maxCh WHERE Id = $id AND TeacherId = $teacherId;";
        cmd.Parameters.AddWithValue("$maxCh", Math.Clamp(maxChapter, 1, 3));
        cmd.Parameters.AddWithValue("$id", classroomId);
        cmd.Parameters.AddWithValue("$teacherId", teacherId);
        return cmd.ExecuteNonQuery() > 0;
    }

    public bool UpdateSettings(
        int classroomId,
        int teacherId,
        string announcementText,
        int targetStartTask,
        int targetEndTask,
        DateTime? targetDueDateUtc,
        bool isJoinOpen,
        bool showLeaderboard)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE Classrooms
            SET AnnouncementText = $ann,
                TargetStartTask = $tStart,
                TargetEndTask = $tEnd,
                TargetDueDateUtc = $tDue,
                IsJoinOpen = $joinOpen,
                ShowLeaderboard = $showLb
            WHERE Id = $id AND TeacherId = $teacherId;
            """;
        cmd.Parameters.AddWithValue("$ann", (announcementText ?? string.Empty).Trim());
        cmd.Parameters.AddWithValue("$tStart", Math.Clamp(targetStartTask, 1, 50));
        cmd.Parameters.AddWithValue("$tEnd", Math.Clamp(targetEndTask, 0, 50));
        cmd.Parameters.AddWithValue("$tDue", targetDueDateUtc.HasValue ? targetDueDateUtc.Value.ToString("O", CultureInfo.InvariantCulture) : DBNull.Value);
        cmd.Parameters.AddWithValue("$joinOpen", isJoinOpen ? 1 : 0);
        cmd.Parameters.AddWithValue("$showLb", showLeaderboard ? 1 : 0);
        cmd.Parameters.AddWithValue("$id", classroomId);
        cmd.Parameters.AddWithValue("$teacherId", teacherId);
        return cmd.ExecuteNonQuery() > 0;
    }

    public bool UpdateJoinCode(int classroomId, int teacherId, string newJoinCode)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "UPDATE Classrooms SET JoinCode = $code WHERE Id = $id AND TeacherId = $teacherId;";
        cmd.Parameters.AddWithValue("$code", newJoinCode.Trim().ToUpperInvariant());
        cmd.Parameters.AddWithValue("$id", classroomId);
        cmd.Parameters.AddWithValue("$teacherId", teacherId);
        return cmd.ExecuteNonQuery() > 0;
    }

    public bool Delete(int classroomId, int teacherId)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "DELETE FROM Classrooms WHERE Id = $id AND TeacherId = $teacherId;";
        cmd.Parameters.AddWithValue("$id", classroomId);
        cmd.Parameters.AddWithValue("$teacherId", teacherId);
        return cmd.ExecuteNonQuery() > 0;
    }

    private static Classroom Map(SqliteDataReader r) => new()
    {
        Id = r.GetInt32(0),
        TeacherId = r.GetInt32(1),
        Name = r.GetString(2),
        JoinCode = r.GetString(3),
        MaxUnlockedChapter = r.GetInt32(4),
        IsActive = r.GetInt32(5) == 1,
        CreatedAtUtc = DateTime.Parse(r.GetString(6), CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind),
        AnnouncementText = r.IsDBNull(7) ? string.Empty : r.GetString(7),
        TargetStartTask = r.IsDBNull(8) ? 1 : r.GetInt32(8),
        TargetEndTask = r.IsDBNull(9) ? 0 : r.GetInt32(9),
        TargetDueDateUtc = r.IsDBNull(10) ? null : DateTime.Parse(r.GetString(10), CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind),
        IsJoinOpen = r.IsDBNull(11) || r.GetInt32(11) == 1,
        ShowLeaderboard = !r.IsDBNull(12) && r.GetInt32(12) == 1
    };
}
