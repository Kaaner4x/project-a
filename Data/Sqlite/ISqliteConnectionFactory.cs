using Microsoft.Data.Sqlite;

namespace project_a.Data.Sqlite;

public interface ISqliteConnectionFactory
{
    SqliteConnection CreateConnection();
    void EnsureDatabaseInitialized();
}
