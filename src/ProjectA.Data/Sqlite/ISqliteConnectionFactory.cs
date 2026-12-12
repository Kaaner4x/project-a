using Microsoft.Data.Sqlite;

namespace ProjectA.Data.Sqlite;

public interface ISqliteConnectionFactory
{
    SqliteConnection CreateConnection();
    void EnsureDatabaseInitialized();
}
