using System.Globalization;
using Microsoft.Data.Sqlite;
using ProjectA.Data.Repositories.Abstractions;
using ProjectA.Data.Sqlite;
using ProjectA.Domain.Entities;

namespace ProjectA.Data.Repositories.Sqlite;

public sealed class SqliteTeacherRepository : ITeacherRepository
{
    private const string SelectColumns =
        "Id, FullName, Email, PasswordHash, EmailVerified, Role, VerificationCodeHash, VerificationExpiresAtUtc, " +
        "RequireLoginCode, SecurityStamp, LastLoginAtUtc, LoginCodeHash, LoginCodeExpiresAtUtc, " +
        "PendingEmail, PendingEmailCodeHash, PendingEmailExpiresAtUtc, ResetCodeHash, ResetCodeExpiresAtUtc, CreatedAtUtc";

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
        cmd.CommandText = $"SELECT {SelectColumns} FROM Teachers WHERE Email = $email LIMIT 1;";
        cmd.Parameters.AddWithValue("$email", email.Trim().ToLowerInvariant());
        using var reader = cmd.ExecuteReader();
        return reader.Read() ? Map(reader) : null;
    }

    public Teacher? GetById(int id)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = $"SELECT {SelectColumns} FROM Teachers WHERE Id = $id LIMIT 1;";
        cmd.Parameters.AddWithValue("$id", id);
        using var reader = cmd.ExecuteReader();
        return reader.Read() ? Map(reader) : null;
    }

    public Teacher? GetFirstAdmin()
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = $"SELECT {SelectColumns} FROM Teachers WHERE Role = 'Admin' ORDER BY Id ASC LIMIT 1;";
        using var reader = cmd.ExecuteReader();
        return reader.Read() ? Map(reader) : null;
    }

    public Teacher Create(Teacher teacher)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO Teachers
                (FullName, Email, PasswordHash, EmailVerified, Role, VerificationCodeHash, VerificationExpiresAtUtc,
                 RequireLoginCode, SecurityStamp, LastLoginAtUtc, LoginCodeHash, LoginCodeExpiresAtUtc,
                 PendingEmail, PendingEmailCodeHash, PendingEmailExpiresAtUtc, ResetCodeHash, ResetCodeExpiresAtUtc, CreatedAtUtc)
            VALUES
                ($name, $email, $hash, $verified, $role, $codeHash, $expires,
                 $reqLoginCode, $stamp, $lastLogin, $loginCodeHash, $loginCodeExp,
                 $pendingEmail, $pendingHash, $pendingExp, $resetHash, $resetExp, $created);
            SELECT last_insert_rowid();
            """;
        cmd.Parameters.AddWithValue("$name", teacher.FullName.Trim());
        cmd.Parameters.AddWithValue("$email", teacher.Email.Trim().ToLowerInvariant());
        cmd.Parameters.AddWithValue("$hash", teacher.PasswordHash);
        cmd.Parameters.AddWithValue("$verified", teacher.EmailVerified ? 1 : 0);
        cmd.Parameters.AddWithValue("$role", string.IsNullOrWhiteSpace(teacher.Role) ? "Teacher" : teacher.Role.Trim());
        cmd.Parameters.AddWithValue("$codeHash", teacher.VerificationCodeHash ?? string.Empty);
        cmd.Parameters.AddWithValue("$expires", FormatNullableUtc(teacher.VerificationExpiresAtUtc));
        cmd.Parameters.AddWithValue("$reqLoginCode", teacher.RequireLoginCode ? 1 : 0);
        cmd.Parameters.AddWithValue("$stamp", teacher.SecurityStamp ?? string.Empty);
        cmd.Parameters.AddWithValue("$lastLogin", FormatNullableUtc(teacher.LastLoginAtUtc));
        cmd.Parameters.AddWithValue("$loginCodeHash", teacher.LoginCodeHash ?? string.Empty);
        cmd.Parameters.AddWithValue("$loginCodeExp", FormatNullableUtc(teacher.LoginCodeExpiresAtUtc));
        cmd.Parameters.AddWithValue("$pendingEmail", teacher.PendingEmail ?? string.Empty);
        cmd.Parameters.AddWithValue("$pendingHash", teacher.PendingEmailCodeHash ?? string.Empty);
        cmd.Parameters.AddWithValue("$pendingExp", FormatNullableUtc(teacher.PendingEmailExpiresAtUtc));
        cmd.Parameters.AddWithValue("$resetHash", teacher.ResetCodeHash ?? string.Empty);
        cmd.Parameters.AddWithValue("$resetExp", FormatNullableUtc(teacher.ResetCodeExpiresAtUtc));
        cmd.Parameters.AddWithValue("$created", teacher.CreatedAtUtc.ToString("O", CultureInfo.InvariantCulture));
        teacher.Id = Convert.ToInt32(cmd.ExecuteScalar());
        return teacher;
    }

    public void UpdateRole(int teacherId, string role)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "UPDATE Teachers SET Role = $role WHERE Id = $id;";
        cmd.Parameters.AddWithValue("$role", string.IsNullOrWhiteSpace(role) ? "Teacher" : role.Trim());
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void SetVerificationCode(int teacherId, string codeHash, DateTime expiresAtUtc)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE Teachers
            SET VerificationCodeHash = $codeHash,
                VerificationExpiresAtUtc = $expires
            WHERE Id = $id;
            """;
        cmd.Parameters.AddWithValue("$codeHash", codeHash);
        cmd.Parameters.AddWithValue("$expires", expiresAtUtc.ToString("O", CultureInfo.InvariantCulture));
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void MarkEmailVerified(int teacherId)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE Teachers
            SET EmailVerified = 1,
                VerificationCodeHash = '',
                VerificationExpiresAtUtc = NULL
            WHERE Id = $id;
            """;
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void SetLoginCode(int teacherId, string codeHash, DateTime expiresAtUtc)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE Teachers
            SET LoginCodeHash = $codeHash,
                LoginCodeExpiresAtUtc = $expires
            WHERE Id = $id;
            """;
        cmd.Parameters.AddWithValue("$codeHash", codeHash);
        cmd.Parameters.AddWithValue("$expires", expiresAtUtc.ToString("O", CultureInfo.InvariantCulture));
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void ClearLoginCodeAndTouchLastLogin(int teacherId, DateTime utcNow)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE Teachers
            SET LoginCodeHash = '',
                LoginCodeExpiresAtUtc = NULL,
                LastLoginAtUtc = $now
            WHERE Id = $id;
            """;
        cmd.Parameters.AddWithValue("$now", utcNow.ToString("O", CultureInfo.InvariantCulture));
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void TouchLastLogin(int teacherId, DateTime utcNow)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "UPDATE Teachers SET LastLoginAtUtc = $now WHERE Id = $id;";
        cmd.Parameters.AddWithValue("$now", utcNow.ToString("O", CultureInfo.InvariantCulture));
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void UpdateProfile(int teacherId, string fullName)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "UPDATE Teachers SET FullName = $name WHERE Id = $id;";
        cmd.Parameters.AddWithValue("$name", fullName.Trim());
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void UpdateRequireLoginCode(int teacherId, bool requireLoginCode)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "UPDATE Teachers SET RequireLoginCode = $req WHERE Id = $id;";
        cmd.Parameters.AddWithValue("$req", requireLoginCode ? 1 : 0);
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void UpdatePasswordAndRotateStamp(int teacherId, string newPasswordHash, string newSecurityStamp)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE Teachers
            SET PasswordHash = $hash,
                SecurityStamp = $stamp
            WHERE Id = $id;
            """;
        cmd.Parameters.AddWithValue("$hash", newPasswordHash);
        cmd.Parameters.AddWithValue("$stamp", newSecurityStamp);
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void RotateSecurityStamp(int teacherId, string newSecurityStamp)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "UPDATE Teachers SET SecurityStamp = $stamp WHERE Id = $id;";
        cmd.Parameters.AddWithValue("$stamp", newSecurityStamp);
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void SetPendingEmail(int teacherId, string pendingEmail, string codeHash, DateTime expiresAtUtc)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE Teachers
            SET PendingEmail = $pendingEmail,
                PendingEmailCodeHash = $codeHash,
                PendingEmailExpiresAtUtc = $expires
            WHERE Id = $id;
            """;
        cmd.Parameters.AddWithValue("$pendingEmail", pendingEmail.Trim().ToLowerInvariant());
        cmd.Parameters.AddWithValue("$codeHash", codeHash);
        cmd.Parameters.AddWithValue("$expires", expiresAtUtc.ToString("O", CultureInfo.InvariantCulture));
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void ConfirmPendingEmail(int teacherId, string newEmail, string newSecurityStamp)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE Teachers
            SET Email = $newEmail,
                EmailVerified = 1,
                PendingEmail = '',
                PendingEmailCodeHash = '',
                PendingEmailExpiresAtUtc = NULL,
                SecurityStamp = $stamp
            WHERE Id = $id;
            """;
        cmd.Parameters.AddWithValue("$newEmail", newEmail.Trim().ToLowerInvariant());
        cmd.Parameters.AddWithValue("$stamp", newSecurityStamp);
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void ClearPendingEmail(int teacherId)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE Teachers
            SET PendingEmail = '',
                PendingEmailCodeHash = '',
                PendingEmailExpiresAtUtc = NULL
            WHERE Id = $id;
            """;
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void SetResetCode(int teacherId, string codeHash, DateTime expiresAtUtc)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE Teachers
            SET ResetCodeHash = $codeHash,
                ResetCodeExpiresAtUtc = $expires
            WHERE Id = $id;
            """;
        cmd.Parameters.AddWithValue("$codeHash", codeHash);
        cmd.Parameters.AddWithValue("$expires", expiresAtUtc.ToString("O", CultureInfo.InvariantCulture));
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public void CompletePasswordReset(int teacherId, string newPasswordHash, string newSecurityStamp)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE Teachers
            SET PasswordHash = $hash,
                SecurityStamp = $stamp,
                ResetCodeHash = '',
                ResetCodeExpiresAtUtc = NULL,
                LoginCodeHash = '',
                LoginCodeExpiresAtUtc = NULL
            WHERE Id = $id;
            """;
        cmd.Parameters.AddWithValue("$hash", newPasswordHash);
        cmd.Parameters.AddWithValue("$stamp", newSecurityStamp);
        cmd.Parameters.AddWithValue("$id", teacherId);
        cmd.ExecuteNonQuery();
    }

    public bool Delete(int teacherId)
    {
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "DELETE FROM Teachers WHERE Id = $id;";
        cmd.Parameters.AddWithValue("$id", teacherId);
        return cmd.ExecuteNonQuery() > 0;
    }

    private static object FormatNullableUtc(DateTime? dt) =>
        dt.HasValue ? dt.Value.ToString("O", CultureInfo.InvariantCulture) : DBNull.Value;

    private static DateTime? ParseNullableUtc(SqliteDataReader r, int ordinal) =>
        r.IsDBNull(ordinal)
            ? null
            : DateTime.Parse(r.GetString(ordinal), CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind);

    private static Teacher Map(SqliteDataReader r) => new()
    {
        Id = r.GetInt32(0),
        FullName = r.GetString(1),
        Email = r.GetString(2),
        PasswordHash = r.GetString(3),
        EmailVerified = !r.IsDBNull(4) && r.GetInt32(4) == 1,
        Role = r.IsDBNull(5) || string.IsNullOrWhiteSpace(r.GetString(5)) ? "Teacher" : r.GetString(5),
        VerificationCodeHash = r.IsDBNull(6) ? string.Empty : r.GetString(6),
        VerificationExpiresAtUtc = ParseNullableUtc(r, 7),
        RequireLoginCode = !r.IsDBNull(8) && r.GetInt32(8) == 1,
        SecurityStamp = r.IsDBNull(9) ? string.Empty : r.GetString(9),
        LastLoginAtUtc = ParseNullableUtc(r, 10),
        LoginCodeHash = r.IsDBNull(11) ? string.Empty : r.GetString(11),
        LoginCodeExpiresAtUtc = ParseNullableUtc(r, 12),
        PendingEmail = r.IsDBNull(13) ? string.Empty : r.GetString(13),
        PendingEmailCodeHash = r.IsDBNull(14) ? string.Empty : r.GetString(14),
        PendingEmailExpiresAtUtc = ParseNullableUtc(r, 15),
        ResetCodeHash = r.IsDBNull(16) ? string.Empty : r.GetString(16),
        ResetCodeExpiresAtUtc = ParseNullableUtc(r, 17),
        CreatedAtUtc = DateTime.Parse(r.GetString(18), CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind)
    };
}
