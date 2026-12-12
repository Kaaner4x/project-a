using Microsoft.Data.Sqlite;

namespace ProjectA.Data.Sqlite;

public sealed class SqliteConnectionFactory : ISqliteConnectionFactory
{
    private readonly string _connectionString;
    private readonly object _initLock = new();
    private bool _initialized;

    public SqliteConnectionFactory(string databasePath)
    {
        var dir = Path.GetDirectoryName(databasePath);
        if (!string.IsNullOrWhiteSpace(dir))
        {
            Directory.CreateDirectory(dir);
        }

        _connectionString = new SqliteConnectionStringBuilder
        {
            DataSource = databasePath,
            Mode = SqliteOpenMode.ReadWriteCreate,
            Cache = SqliteCacheMode.Default
        }.ToString();
    }

    public SqliteConnection CreateConnection()
    {
        var connection = new SqliteConnection(_connectionString);
        connection.Open();
        using var pragma = connection.CreateCommand();
        pragma.CommandText = "PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;";
        pragma.ExecuteNonQuery();
        return connection;
    }

    public void EnsureDatabaseInitialized()
    {
        if (_initialized) return;
        lock (_initLock)
        {
            if (_initialized) return;
            using var conn = CreateConnection();
            using var cmd = conn.CreateCommand();
            cmd.CommandText = """
                PRAGMA journal_mode = WAL;
                PRAGMA synchronous = NORMAL;

                CREATE TABLE IF NOT EXISTS Teachers (
                    Id INTEGER PRIMARY KEY AUTOINCREMENT,
                    FullName TEXT NOT NULL,
                    Email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                    PasswordHash TEXT NOT NULL,
                    CreatedAtUtc TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS Classrooms (
                    Id INTEGER PRIMARY KEY AUTOINCREMENT,
                    TeacherId INTEGER NOT NULL,
                    Name TEXT NOT NULL,
                    JoinCode TEXT NOT NULL UNIQUE COLLATE NOCASE,
                    MaxUnlockedChapter INTEGER NOT NULL DEFAULT 3,
                    IsActive INTEGER NOT NULL DEFAULT 1,
                    CreatedAtUtc TEXT NOT NULL,
                    AnnouncementText TEXT NOT NULL DEFAULT '',
                    TargetStartTask INTEGER NOT NULL DEFAULT 1,
                    TargetEndTask INTEGER NOT NULL DEFAULT 0,
                    TargetDueDateUtc TEXT NULL,
                    IsJoinOpen INTEGER NOT NULL DEFAULT 1,
                    ShowLeaderboard INTEGER NOT NULL DEFAULT 0,
                    FOREIGN KEY (TeacherId) REFERENCES Teachers(Id) ON DELETE CASCADE
                );

                CREATE INDEX IF NOT EXISTS IX_Classrooms_TeacherId
                    ON Classrooms(TeacherId) WHERE IsActive = 1;

                CREATE TABLE IF NOT EXISTS Students (
                    Id INTEGER PRIMARY KEY AUTOINCREMENT,
                    ClassroomId INTEGER NOT NULL,
                    FullName TEXT NOT NULL,
                    GradeSection TEXT NOT NULL,
                    PinHash TEXT NOT NULL DEFAULT '',
                    CreatedAtUtc TEXT NOT NULL,
                    LastActiveAtUtc TEXT NOT NULL,
                    FOREIGN KEY (ClassroomId) REFERENCES Classrooms(Id) ON DELETE CASCADE
                );

                CREATE UNIQUE INDEX IF NOT EXISTS IX_Students_Class_Name_Grade
                    ON Students(ClassroomId, FullName COLLATE NOCASE, GradeSection COLLATE NOCASE);

                CREATE TABLE IF NOT EXISTS StudentTaskStats (
                    Id INTEGER PRIMARY KEY AUTOINCREMENT,
                    StudentId INTEGER NOT NULL,
                    TaskId INTEGER NOT NULL,
                    IsCompleted INTEGER NOT NULL DEFAULT 0,
                    AttemptCount INTEGER NOT NULL DEFAULT 0,
                    SyntaxErrorCount INTEGER NOT NULL DEFAULT 0,
                    LogicErrorCount INTEGER NOT NULL DEFAULT 0,
                    HintCount INTEGER NOT NULL DEFAULT 0,
                    TimeSpentSeconds INTEGER NOT NULL DEFAULT 0,
                    CompletedAtUtc TEXT NULL,
                    UpdatedAtUtc TEXT NOT NULL,
                    FOREIGN KEY (StudentId) REFERENCES Students(Id) ON DELETE CASCADE,
                    UNIQUE (StudentId, TaskId)
                );
                """;
            cmd.ExecuteNonQuery();
            EnsureClassroomColumns(conn);
            EnsureStudentColumns(conn);
            _initialized = true;
        }
    }

    private static void EnsureStudentColumns(SqliteConnection conn)
    {
        var existing = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        using (var info = conn.CreateCommand())
        {
            info.CommandText = "PRAGMA table_info(Students);";
            using var r = info.ExecuteReader();
            while (r.Read()) existing.Add(r.GetString(1));
        }

        if (!existing.Contains("PinHash"))
        {
            using var alter = conn.CreateCommand();
            alter.CommandText = "ALTER TABLE Students ADD COLUMN PinHash TEXT NOT NULL DEFAULT '';";
            alter.ExecuteNonQuery();
        }
    }

    private static void EnsureClassroomColumns(SqliteConnection conn)
    {
        var existing = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        using (var info = conn.CreateCommand())
        {
            info.CommandText = "PRAGMA table_info(Classrooms);";
            using var r = info.ExecuteReader();
            while (r.Read()) existing.Add(r.GetString(1));
        }

        var migrations = new (string Column, string Sql)[]
        {
            ("AnnouncementText", "ALTER TABLE Classrooms ADD COLUMN AnnouncementText TEXT NOT NULL DEFAULT '';"),
            ("TargetStartTask", "ALTER TABLE Classrooms ADD COLUMN TargetStartTask INTEGER NOT NULL DEFAULT 1;"),
            ("TargetEndTask", "ALTER TABLE Classrooms ADD COLUMN TargetEndTask INTEGER NOT NULL DEFAULT 0;"),
            ("TargetDueDateUtc", "ALTER TABLE Classrooms ADD COLUMN TargetDueDateUtc TEXT NULL;"),
            ("IsJoinOpen", "ALTER TABLE Classrooms ADD COLUMN IsJoinOpen INTEGER NOT NULL DEFAULT 1;"),
            ("ShowLeaderboard", "ALTER TABLE Classrooms ADD COLUMN ShowLeaderboard INTEGER NOT NULL DEFAULT 0;")
        };

        foreach (var (col, sql) in migrations)
        {
            if (existing.Contains(col)) continue;
            using var alter = conn.CreateCommand();
            alter.CommandText = sql;
            alter.ExecuteNonQuery();
        }
    }
}
