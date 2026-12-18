using System.Text.RegularExpressions;

namespace ProjectA.IntegrationTests.Infrastructure;

public static partial class AntiforgeryTestHelper
{
    [GeneratedRegex(@"name=""__RequestVerificationToken""[^>]*value=""([^""]+)""", RegexOptions.IgnoreCase)]
    private static partial Regex TokenRegex();

    public static async Task<string> FetchVerificationTokenAsync(HttpClient client, string getUrl)
    {
        using var response = await client.GetAsync(getUrl);
        response.EnsureSuccessStatusCode();
        string html = await response.Content.ReadAsStringAsync();
        var match = TokenRegex().Match(html);
        if (!match.Success)
            throw new InvalidOperationException($"Could not find __RequestVerificationToken in response from {getUrl}.");
        return match.Groups[1].Value;
    }
}
