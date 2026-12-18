using System.Globalization;
using Npgsql;
using ProjectA.Data.Postgres;
using ProjectA.Data.Repositories.Abstractions;
using ProjectA.Domain.Entities;

namespace ProjectA.Data.Repositories.Postgres;

public sealed class PostgresTeacherRepository : ITeacherRepository
{
    private const string SelectColumns = """
        Id, FullName, Email, PasswordHash, Role,
        IsEmailVerified, VerificationCodeHash, VerificationExpiresAtUtc,
        RequireLoginCode, LoginCodeHash, LoginCodeExpiresAtUtc,
        PendingEmail, PendingEmailCodeHash, PendingEmailExpiresAtUtc,
        ResetCodeHash, ResetCodeExpiresAtUtc, SecurityStamp,
        CreatedAtUtc, LastLoginAtUtc
        """;

    private readonly IPostgresConnectionFactory _factory;

    public PostgresTeacherRepository(IPostgresConnectionFactory factory)
    {
        _factory = factory;
        _factory.EnsureDatabaseInitialized();
    }

    public Teacher? GetByEmail(string email)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = $"SELECT {SelectColumns} FROM Teachers WHERE lower(Email) = lower(@email) LIMIT 1;";
        cmd.Parameters.AddWithValue("@email", email.Trim());
        using var r = cmd.ExecuteReader();
        return r.Read() ? Map(r) : null;
    }

    public Teacher? GetById(int id)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = $"SELECT {SelectColumns} FROM Teachers WHERE Id = @id LIMIT 1;";
        cmd.Parameters.AddWithValue("@id", id);
        using var r = cmd.ExecuteReader();
        return r.Read() ? Map(r) : null;
    }

    public Teacher? GetFirstAdmin()
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = $"SELECT {SelectColumns} FROM Teachers WHERE lower(Role) = 'admin' ORDER BY Id ASC LIMIT 1;";
        using var r = cmd.ExecuteReader();
        return r.Read() ? Map(r) : null;
    }

    public Teacher Create(Teacher teacher)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO Teachers
                (FullName, Email, PasswordHash, Role, IsEmailVerified, VerificationCodeHash, VerificationExpiresAtUtc,
                 RequireLoginCode, SecurityStamp, CreatedAtUtc)
            VALUES
                (@name, @email, @hash, @role, @verified, @vhash, @vexp, @reqLogin, @stamp, @created)
            RETURNING Id;
            """;
        cmd.Parameters.AddWithValue("@name", teacher.FullName.Trim());
        cmd.Parameters.AddWithValue("@email", teacher.Email.Trim().ToLowerInvariant());
        cmd.Parameters.AddWithValue("@hash", teacher.PasswordHash);
        cmd.Parameters.AddWithValue("@role", string.IsNullOrWhiteSpace(teacher.Role) ? "Teacher" : teacher.Role);
        cmd.Parameters.AddWithValue("@verified", teacher.EmailVerified ? 1 : 0);
        cmd.Parameters.AddWithValue("@vhash", string.IsNullOrEmpty(teacher.VerificationCodeHash) ? DBNull.Value : teacher.VerificationCodeHash);
        cmd.Parameters.AddWithValue("@vexp", ToDbIso(teacher.VerificationExpiresAtUtc));
        cmd.Parameters.AddWithValue("@reqLogin", teacher.RequireLoginCode ? 1 : 0);
        cmd.Parameters.AddWithValue("@stamp", string.IsNullOrEmpty(teacher.SecurityStamp) ? Guid.NewGuid().ToString("N") : teacher.SecurityStamp);
        cmd.Parameters.AddWithValue("@created", teacher.CreatedAtUtc.ToString("O", CultureInfo.InvariantCulture));
        teacher.Id = Convert.ToInt32(cmd.ExecuteScalar());
        return teacher;
    }

    public void UpdateRole(int teacherId, string role) =>
        Exec("UPDATE Teachers SET Role = @role WHERE Id = @id;", ("@role", role), ("@id", teacherId));

    public void SetVerificationCode(int teacherId, string codeHash, DateTime expiresAtUtc) =>
        Exec("UPDATE Teachers SET VerificationCodeHash = @h, VerificationExpiresAtUtc = @e WHERE Id = @id;",
            ("@h", codeHash), ("@e", expiresAtUtc.ToString("O", CultureInfo.InvariantCulture)), ("@id", teacherId));

    public void MarkEmailVerified(int teacherId) =>
        Exec("UPDATE Teachers SET IsEmailVerified = 1, VerificationCodeHash = NULL, VerificationExpiresAtUtc = NULL WHERE Id = @id;",
            ("@id", teacherId));

    public void SetLoginCode(int teacherId, string codeHash, DateTime expiresAtUtc) =>
        Exec("UPDATE Teachers SET LoginCodeHash = @h, LoginCodeExpiresAtUtc = @e WHERE Id = @id;",
            ("@h", codeHash), ("@e", expiresAtUtc.ToString("O", CultureInfo.InvariantCulture)), ("@id", teacherId));

    public void ClearLoginCodeAndTouchLastLogin(int teacherId, DateTime utcNow) =>
        Exec("UPDATE Teachers SET LoginCodeHash = NULL, LoginCodeExpiresAtUtc = NULL, LastLoginAtUtc = @now WHERE Id = @id;",
            ("@now", utcNow.ToString("O", CultureInfo.InvariantCulture)), ("@id", teacherId));

    public void TouchLastLogin(int teacherId, DateTime utcNow) =>
        Exec("UPDATE Teachers SET LastLoginAtUtc = @now WHERE Id = @id;",
            ("@now", utcNow.ToString("O", CultureInfo.InvariantCulture)), ("@id", teacherId));

    public void UpdateProfile(int teacherId, string fullName) =>
        Exec("UPDATE Teachers SET FullName = @name WHERE Id = @id;", ("@name", fullName.Trim()), ("@id", teacherId));

    public void UpdateRequireLoginCode(int teacherId, bool requireLoginCode) =>
        Exec("UPDATE Teachers SET RequireLoginCode = @req WHERE Id = @id;", ("@req", requireLoginCode ? 1 : 0), ("@id", teacherId));

    public void UpdatePasswordAndRotateStamp(int teacherId, string newPasswordHash, string newSecurityStamp) =>
        Exec("UPDATE Teachers SET PasswordHash = @h, SecurityStamp = @s WHERE Id = @id;",
            ("@h", newPasswordHash), ("@s", newSecurityStamp), ("@id", teacherId));

    public void RotateSecurityStamp(int teacherId, string newSecurityStamp) =>
        Exec("UPDATE Teachers SET SecurityStamp = @s WHERE Id = @id;", ("@s", newSecurityStamp), ("@id", teacherId));

    public void SetPendingEmail(int teacherId, string pendingEmail, string codeHash, DateTime expiresAtUtc) =>
        Exec("UPDATE Teachers SET PendingEmail = @pe, PendingEmailCodeHash = @h, PendingEmailExpiresAtUtc = @e WHERE Id = @id;",
            ("@pe", pendingEmail.Trim().ToLowerInvariant()), ("@h", codeHash),
            ("@e", expiresAtUtc.ToString("O", CultureInfo.InvariantCulture)), ("@id", teacherId));

    public void ConfirmPendingEmail(int teacherId, string newEmail, string newSecurityStamp) =>
        Exec("UPDATE Teachers SET Email = @em, IsEmailVerified = 1, PendingEmail = NULL, PendingEmailCodeHash = NULL, PendingEmailExpiresAtUtc = NULL, SecurityStamp = @s WHERE Id = @id;",
            ("@em", newEmail.Trim().ToLowerInvariant()), ("@s", newSecurityStamp), ("@id", teacherId));

    public void ClearPendingEmail(int teacherId) =>
        Exec("UPDATE Teachers SET PendingEmail = NULL, PendingEmailCodeHash = NULL, PendingEmailExpiresAtUtc = NULL WHERE Id = @id;",
            ("@id", teacherId));

    public void SetResetCode(int teacherId, string codeHash, DateTime expiresAtUtc) =>
        Exec("UPDATE Teachers SET ResetCodeHash = @h, ResetCodeExpiresAtUtc = @e WHERE Id = @id;",
            ("@h", codeHash), ("@e", expiresAtUtc.ToString("O", CultureInfo.InvariantCulture)), ("@id", teacherId));

    public void CompletePasswordReset(int teacherId, string newPasswordHash, string newSecurityStamp) =>
        Exec("UPDATE Teachers SET PasswordHash = @h, ResetCodeHash = NULL, ResetCodeExpiresAtUtc = NULL, LoginCodeHash = NULL, LoginCodeExpiresAtUtc = NULL, SecurityStamp = @s WHERE Id = @id;",
            ("@h", newPasswordHash), ("@s", newSecurityStamp), ("@id", teacherId));

    public bool Delete(int teacherId)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "DELETE FROM Teachers WHERE Id = @id;";
        cmd.Parameters.AddWithValue("@id", teacherId);
        return cmd.ExecuteNonQuery() > 0;
    }

    private void Exec(string sql, params (string Name, object Value)[] parameters)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = sql;
        foreach (var (name, val) in parameters) cmd.Parameters.AddWithValue(name, val);
        cmd.ExecuteNonQuery();
    }

    private static object ToDbIso(DateTime? dt) =>
        dt.HasValue ? dt.Value.ToString("O", CultureInfo.InvariantCulture) : DBNull.Value;

    private static DateTime? ParseNullableUtc(NpgsqlDataReader r, int idx) =>
        r.IsDBNull(idx) ? null : DateTime.Parse(r.GetString(idx), CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind);

    private static Teacher Map(NpgsqlDataReader r) => new()
    {
        Id = r.GetInt32(0),
        FullName = r.GetString(1),
        Email = r.GetString(2),
        PasswordHash = r.GetString(3),
        Role = r.IsDBNull(4) ? "Teacher" : r.GetString(4),
        EmailVerified = r.GetInt32(5) == 1,
        VerificationCodeHash = r.IsDBNull(6) ? string.Empty : r.GetString(6),
        VerificationExpiresAtUtc = ParseNullableUtc(r, 7),
        RequireLoginCode = r.GetInt32(8) == 1,
        LoginCodeHash = r.IsDBNull(9) ? string.Empty : r.GetString(9),
        LoginCodeExpiresAtUtc = ParseNullableUtc(r, 10),
        PendingEmail = r.IsDBNull(11) ? string.Empty : r.GetString(11),
        PendingEmailCodeHash = r.IsDBNull(12) ? string.Empty : r.GetString(12),
        PendingEmailExpiresAtUtc = ParseNullableUtc(r, 13),
        ResetCodeHash = r.IsDBNull(14) ? string.Empty : r.GetString(14),
        ResetCodeExpiresAtUtc = ParseNullableUtc(r, 15),
        SecurityStamp = r.IsDBNull(16) ? string.Empty : r.GetString(16),
        CreatedAtUtc = DateTime.Parse(r.GetString(17), CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind),
        LastLoginAtUtc = ParseNullableUtc(r, 18)
    };
}
