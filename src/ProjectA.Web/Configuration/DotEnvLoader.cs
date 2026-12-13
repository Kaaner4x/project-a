namespace ProjectA.Web.Configuration;

/// <summary>
/// Loads key=value pairs from a local .env file into process environment variables
/// without overwriting variables already provided by the host (e.g. Render / Docker).
/// </summary>
public static class DotEnvLoader
{
    public static void LoadIfPresent()
    {
        string? envPath = FindEnvFile();
        if (envPath == null) return;

        foreach (string rawLine in File.ReadAllLines(envPath))
        {
            string line = rawLine.Trim();
            if (string.IsNullOrEmpty(line) || line.StartsWith('#')) continue;

            if (line.StartsWith("export ", StringComparison.Ordinal))
                line = line[7..].Trim();

            int sep = line.IndexOf('=');
            if (sep <= 0) continue;

            string key = line[..sep].Trim();
            string value = line[(sep + 1)..].Trim();

            if (value.Length >= 2 &&
                ((value[0] == '"' && value[^1] == '"') || (value[0] == '\'' && value[^1] == '\'')))
            {
                value = value[1..^1];
            }

            if (string.IsNullOrWhiteSpace(key)) continue;

            if (string.IsNullOrEmpty(Environment.GetEnvironmentVariable(key)))
            {
                Environment.SetEnvironmentVariable(key, value);
            }
        }
    }

    private static string? FindEnvFile()
    {
        var dir = new DirectoryInfo(Directory.GetCurrentDirectory());
        for (int depth = 0; depth < 4 && dir != null; depth++)
        {
            string candidate = Path.Combine(dir.FullName, ".env");
            if (File.Exists(candidate)) return candidate;
            dir = dir.Parent;
        }
        return null;
    }
}
