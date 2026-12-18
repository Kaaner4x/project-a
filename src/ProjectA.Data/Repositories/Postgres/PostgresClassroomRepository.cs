using System.Globalization;
using Npgsql;
using ProjectA.Data.Postgres;
using ProjectA.Data.Repositories.Abstractions;
using ProjectA.Domain.Entities;

namespace ProjectA.Data.Repositories.Postgres;

public sealed class PostgresClassroomRepository : IClassroomRepository
{
    private const string SelectColumns = """
        Id, TeacherId, Name, JoinCode, MaxUnlockedChapter, IsActive,
        AnnouncementText, TargetStartTask, TargetEndTask, TargetDueDateUtc,
        IsJoinOpen, ShowLeaderboard, CreatedAtUtc
        """;

    private readonly IPostgresConnectionFactory _factory;

    public PostgresClassroomRepository(IPostgresConnectionFactory factory)
    {
        _factory = factory;
        _factory.EnsureDatabaseInitialized();
    }

    public IReadOnlyList<Classroom> GetByTeacherId(int teacherId)
    {
        var list = new List<Classroom>();
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = $"SELECT {SelectColumns} FROM Classrooms WHERE TeacherId = @tid AND IsActive = 1 ORDER BY Id DESC;";
        cmd.Parameters.AddWithValue("@tid", teacherId);
        using var r = cmd.ExecuteReader();
        while (r.Read()) list.Add(Map(r));
        return list;
    }

    public Classroom? GetById(int id)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = $"SELECT {SelectColumns} FROM Classrooms WHERE Id = @id LIMIT 1;";
        cmd.Parameters.AddWithValue("@id", id);
        using var r = cmd.ExecuteReader();
        return r.Read() ? Map(r) : null;
    }

    public Classroom? GetByJoinCode(string joinCode)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = $"SELECT {SelectColumns} FROM Classrooms WHERE upper(JoinCode) = upper(@code) AND IsActive = 1 LIMIT 1;";
        cmd.Parameters.AddWithValue("@code", joinCode.Trim());
        using var r = cmd.ExecuteReader();
        return r.Read() ? Map(r) : null;
    }

    public Classroom Create(Classroom classroom)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO Classrooms
                (TeacherId, Name, JoinCode, MaxUnlockedChapter, IsActive, AnnouncementText,
                 TargetStartTask, TargetEndTask, TargetDueDateUtc, IsJoinOpen, ShowLeaderboard, CreatedAtUtc)
            VALUES
                (@tid, @name, @code, @maxCh, @active, @ann, @ts, @te, @tdue, @open, @lb, @created)
            RETURNING Id;
            """;
        cmd.Parameters.AddWithValue("@tid", classroom.TeacherId);
        cmd.Parameters.AddWithValue("@name", classroom.Name.Trim());
        cmd.Parameters.AddWithValue("@code", classroom.JoinCode.Trim().ToUpperInvariant());
        cmd.Parameters.AddWithValue("@maxCh", Math.Clamp(classroom.MaxUnlockedChapter, 1, 3));
        cmd.Parameters.AddWithValue("@active", classroom.IsActive ? 1 : 0);
        cmd.Parameters.AddWithValue("@ann", classroom.AnnouncementText ?? string.Empty);
        cmd.Parameters.AddWithValue("@ts", Math.Clamp(classroom.TargetStartTask, 1, 50));
        cmd.Parameters.AddWithValue("@te", Math.Clamp(classroom.TargetEndTask, 0, 50));
        cmd.Parameters.AddWithValue("@tdue", classroom.TargetDueDateUtc.HasValue
            ? classroom.TargetDueDateUtc.Value.ToString("O", CultureInfo.InvariantCulture)
            : DBNull.Value);
        cmd.Parameters.AddWithValue("@open", classroom.IsJoinOpen ? 1 : 0);
        cmd.Parameters.AddWithValue("@lb", classroom.ShowLeaderboard ? 1 : 0);
        cmd.Parameters.AddWithValue("@created", classroom.CreatedAtUtc.ToString("O", CultureInfo.InvariantCulture));
        classroom.Id = Convert.ToInt32(cmd.ExecuteScalar());
        return classroom;
    }

    public bool UpdateMaxUnlockedChapter(int classroomId, int teacherId, int maxChapter)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "UPDATE Classrooms SET MaxUnlockedChapter = @maxCh WHERE Id = @cid AND TeacherId = @tid;";
        cmd.Parameters.AddWithValue("@maxCh", Math.Clamp(maxChapter, 1, 3));
        cmd.Parameters.AddWithValue("@cid", classroomId);
        cmd.Parameters.AddWithValue("@tid", teacherId);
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
            SET AnnouncementText = @ann,
                TargetStartTask = @ts,
                TargetEndTask = @te,
                TargetDueDateUtc = @tdue,
                IsJoinOpen = @open,
                ShowLeaderboard = @lb
            WHERE Id = @cid AND TeacherId = @tid;
            """;
        cmd.Parameters.AddWithValue("@ann", announcementText ?? string.Empty);
        cmd.Parameters.AddWithValue("@ts", Math.Clamp(targetStartTask, 1, 50));
        cmd.Parameters.AddWithValue("@te", Math.Clamp(targetEndTask, 0, 50));
        cmd.Parameters.AddWithValue("@tdue", targetDueDateUtc.HasValue
            ? targetDueDateUtc.Value.ToString("O", CultureInfo.InvariantCulture)
            : DBNull.Value);
        cmd.Parameters.AddWithValue("@open", isJoinOpen ? 1 : 0);
        cmd.Parameters.AddWithValue("@lb", showLeaderboard ? 1 : 0);
        cmd.Parameters.AddWithValue("@cid", classroomId);
        cmd.Parameters.AddWithValue("@tid", teacherId);
        return cmd.ExecuteNonQuery() > 0;
    }

    public bool UpdateJoinCode(int classroomId, int teacherId, string newJoinCode)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "UPDATE Classrooms SET JoinCode = @code WHERE Id = @cid AND TeacherId = @tid;";
        cmd.Parameters.AddWithValue("@code", newJoinCode.Trim().ToUpperInvariant());
        cmd.Parameters.AddWithValue("@cid", classroomId);
        cmd.Parameters.AddWithValue("@tid", teacherId);
        return cmd.ExecuteNonQuery() > 0;
    }

    public bool Delete(int classroomId, int teacherId)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "DELETE FROM Classrooms WHERE Id = @cid AND TeacherId = @tid;";
        cmd.Parameters.AddWithValue("@cid", classroomId);
        cmd.Parameters.AddWithValue("@tid", teacherId);
        return cmd.ExecuteNonQuery() > 0;
    }

    private static Classroom Map(NpgsqlDataReader r) => new()
    {
        Id = r.GetInt32(0),
        TeacherId = r.GetInt32(1),
        Name = r.GetString(2),
        JoinCode = r.GetString(3),
        MaxUnlockedChapter = r.GetInt32(4),
        IsActive = r.GetInt32(5) == 1,
        AnnouncementText = r.IsDBNull(6) ? string.Empty : r.GetString(6),
        TargetStartTask = r.GetInt32(7),
        TargetEndTask = r.GetInt32(8),
        TargetDueDateUtc = r.IsDBNull(9) ? null : DateTime.Parse(r.GetString(9), CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind),
        IsJoinOpen = r.GetInt32(10) == 1,
        ShowLeaderboard = r.GetInt32(11) == 1,
        CreatedAtUtc = DateTime.Parse(r.GetString(12), CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind)
    };
}
