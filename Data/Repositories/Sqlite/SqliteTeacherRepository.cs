using System.Globalization;
using Microsoft.Data.Sqlite;
using project_a.Data.Repositories.Abstractions;
using project_a.Data.Sqlite;
using project_a.Domain.Entities;

namespace project_a.Data.Repositories.Sqlite;

public sealed class SqliteTeacherRepository : ITeacherRepository
{
    private readonly ISqliteConnectionFactory _factory;

    public SqliteTeacherRepository(ISqliteConnectionFactory factory)
    {
        _factory = factory;
        _factory.EnsureDatabaseInitialized();
    }

    public Teacher? GetByEmail(string email)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT Id, FullName, Email, PasswordHash, CreatedAtUtc FROM Teachers WHERE Email = $email LIMIT 1;";
        cmd.Parameters.AddWithValue("$email", email.Trim().ToLowerInvariant());
        using var reader = cmd.ExecuteReader();
        return reader.Read() ? Map(reader) : null;
    }

    public Teacher? GetById(int id)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT Id, FullName, Email, PasswordHash, CreatedAtUtc FROM Teachers WHERE Id = $id LIMIT 1;";
        cmd.Parameters.AddWithValue("$id", id);
        using var reader = cmd.ExecuteReader();
        return reader.Read() ? Map(reader) : null;
    }

    public Teacher Create(Teacher teacher)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO Teachers (FullName, Email, PasswordHash, CreatedAtUtc)
            VALUES ($name, $email, $hash, $created);
            SELECT last_insert_rowid();
            """;
        cmd.Parameters.AddWithValue("$name", teacher.FullName.Trim());
        cmd.Parameters.AddWithValue("$email", teacher.Email.Trim().ToLowerInvariant());
        cmd.Parameters.AddWithValue("$hash", teacher.PasswordHash);
        cmd.Parameters.AddWithValue("$created", teacher.CreatedAtUtc.ToString("O", CultureInfo.InvariantCulture));
        teacher.Id = Convert.ToInt32(cmd.ExecuteScalar());
        return teacher;
    }

    private static Teacher Map(SqliteDataReader r) => new()
    {
        Id = r.GetInt32(0),
        FullName = r.GetString(1),
        Email = r.GetString(2),
        PasswordHash = r.GetString(3),
        CreatedAtUtc = DateTime.Parse(r.GetString(4), CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind)
    };
}
