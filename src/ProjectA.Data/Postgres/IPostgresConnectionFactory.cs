using Npgsql;

namespace ProjectA.Data.Postgres;

public interface IPostgresConnectionFactory
{
    NpgsqlConnection CreateConnection();
    void EnsureDatabaseInitialized();
}
