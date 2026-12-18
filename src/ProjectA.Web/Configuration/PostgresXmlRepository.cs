using System.Globalization;
using System.Xml.Linq;
using Microsoft.AspNetCore.DataProtection.Repositories;
using ProjectA.Data.Postgres;

namespace ProjectA.Web.Configuration;

public sealed class PostgresXmlRepository : IXmlRepository
{
    private readonly IPostgresConnectionFactory _factory;

    public PostgresXmlRepository(IPostgresConnectionFactory factory)
    {
        _factory = factory;
        _factory.EnsureDatabaseInitialized();
    }

    public IReadOnlyCollection<XElement> GetAllElements()
    {
        var list = new List<XElement>();
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT Xml FROM DataProtectionKeys ORDER BY Id ASC;";
        using var reader = cmd.ExecuteReader();
        while (reader.Read())
        {
            if (!reader.IsDBNull(0))
            {
                list.Add(XElement.Parse(reader.GetString(0)));
            }
        }
        return list.AsReadOnly();
    }

    public void StoreElement(XElement element, string friendlyName)
    {
        ArgumentNullException.ThrowIfNull(element);
        using var conn = _factory.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO DataProtectionKeys (FriendlyName, Xml, CreatedAtUtc)
            VALUES (@name, @xml, @created);
            """;
        cmd.Parameters.AddWithValue("@name", friendlyName ?? string.Empty);
        cmd.Parameters.AddWithValue("@xml", element.ToString(SaveOptions.DisableFormatting));
        cmd.Parameters.AddWithValue("@created", DateTime.UtcNow.ToString("O", CultureInfo.InvariantCulture));
        cmd.ExecuteNonQuery();
    }
}
