using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.DependencyInjection;
using ProjectA.IntegrationTests.Infrastructure;
using Xunit;

namespace ProjectA.IntegrationTests;

public sealed class AcademyAndStudentHttpIntegrationTests
{
    [Theory]
    [InlineData("/Akademi/Gorev/5")]
    [InlineData("/Akademi/Gorev/olmayan-slug")]
    [InlineData("/Akademi/Gorev/ilk-karar?id=1")]
    [InlineData("/Akademi/Gorev/ilk-karar?taskId=1")]
    [InlineData("/Akademi/Gorev/ilk-karar?gorev=1")]
    public async Task Academy_InvalidOrNumericSlugOrQueryParams_RedirectsToAcademyIndex(string path)
    {
        using var factory = new PuskulWebApplicationFactory();
        using var client = factory.CreateHttpsClient(allowAutoRedirect: false);

        using var response = await client.GetAsync(path);

        Assert.Equal(HttpStatusCode.Redirect, response.StatusCode);
        Assert.Equal("/Academy", response.Headers.Location?.OriginalString);
    }

    [Fact]
    public async Task Academy_GuestSequentialLock_BlocksLockedTask_UnlocksAfterValidCompletion()
    {
        using var factory = new PuskulWebApplicationFactory();
        using var client = factory.CreateHttpsClient(allowAutoRedirect: false);

        using var task1Resp = await client.GetAsync("/Akademi/Gorev/ilk-karar");
        Assert.Equal(HttpStatusCode.OK, task1Resp.StatusCode);

        using var task2Locked = await client.GetAsync("/Akademi/Gorev/karsilastirmalar");
        Assert.Equal(HttpStatusCode.Redirect, task2Locked.StatusCode);
        Assert.Equal("/Academy", task2Locked.Headers.Location?.OriginalString);

        // Skipping ahead via API must be rejected with 403
        using var skipResp = await client.PostAsJsonAsync("/api/academy/complete", new { taskId = 2 });
        Assert.Equal(HttpStatusCode.Forbidden, skipResp.StatusCode);

        // Completing task 1 unlocks task 2 via signed cookie
        using var complete1Resp = await client.PostAsJsonAsync("/api/academy/complete", new { taskId = 1 });
        Assert.Equal(HttpStatusCode.OK, complete1Resp.StatusCode);

        using var task2Unlocked = await client.GetAsync("/Akademi/Gorev/karsilastirmalar");
        Assert.Equal(HttpStatusCode.OK, task2Unlocked.StatusCode);

        // Task 3 must still remain locked
        using var task3Locked = await client.GetAsync("/Akademi/Gorev/uclu-yol-ayrimi");
        Assert.Equal(HttpStatusCode.Redirect, task3Locked.StatusCode);
    }

    [Fact]
    public async Task StudentJoin_TelemetryAndSequentialTaskUnlock_WorksEndToEnd()
    {
        using var factory = new PuskulWebApplicationFactory();
        using var client = factory.CreateHttpsClient(allowAutoRedirect: false);

        string token = await AntiforgeryTestHelper.FetchVerificationTokenAsync(client, "/Katil");
        using var joinContent = new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["__RequestVerificationToken"] = token,
            ["fullName"] = "Zeynep Kaya",
            ["gradeSection"] = "6. Sınıf",
            ["fieldArea"] = "Genel Yetenek"
        });

        using var joinResp = await client.PostAsync("/Katil", joinContent);
        Assert.Equal(HttpStatusCode.Redirect, joinResp.StatusCode);
        Assert.Equal("/Akademi", joinResp.Headers.Location?.OriginalString);

        using var stateResp = await client.GetAsync("/api/student/state");
        Assert.Equal(HttpStatusCode.OK, stateResp.StatusCode);
        using var stateDoc = JsonDocument.Parse(await stateResp.Content.ReadAsStringAsync());
        Assert.True(stateDoc.RootElement.GetProperty("active").GetBoolean());
        Assert.Equal("Zeynep Kaya", stateDoc.RootElement.GetProperty("fullName").GetString());

        // Task 2 is locked for newly joined student
        using var task2Locked = await client.GetAsync("/Akademi/Gorev/karsilastirmalar");
        Assert.Equal(HttpStatusCode.Redirect, task2Locked.StatusCode);

        // Record task 1 completion telemetry
        using var telemetryResp = await client.PostAsJsonAsync("/api/telemetry/event", new
        {
            taskId = 1,
            eventType = "complete",
            elapsedSeconds = 18
        });
        Assert.Equal(HttpStatusCode.OK, telemetryResp.StatusCode);
        using var telDoc = JsonDocument.Parse(await telemetryResp.Content.ReadAsStringAsync());
        Assert.True(telDoc.RootElement.GetProperty("recorded").GetBoolean());

        // Now Task 2 is unlocked on the server
        using var task2Unlocked = await client.GetAsync("/Akademi/Gorev/karsilastirmalar");
        Assert.Equal(HttpStatusCode.OK, task2Unlocked.StatusCode);
    }

    [Fact]
    public async Task TamperedStudentCookie_IsRejectedSafely()
    {
        using var factory = new PuskulWebApplicationFactory();
        using var client = factory.CreateHttpsClient(allowAutoRedirect: false, handleCookies: false);

        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/student/state");
        request.Headers.Add("Cookie", "puskul_student_session=tampered-invalid-payload");

        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.False(doc.RootElement.GetProperty("active").GetBoolean());
    }

    [Fact]
    public async Task StudentJoin_MissingAntiforgeryToken_Returns400BadRequest()
    {
        using var factory = new PuskulWebApplicationFactory();
        using var client = factory.CreateHttpsClient(allowAutoRedirect: false);

        using var content = new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["fullName"] = "Can Yılmaz",
            ["gradeSection"] = "6. Sınıf",
            ["fieldArea"] = "Genel Yetenek"
        });

        using var response = await client.PostAsync("/Katil", content);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task StudentJoin_LeaveClassroom_ClearsSessionCookie()
    {
        using var factory = new PuskulWebApplicationFactory();
        using var client = factory.CreateHttpsClient(allowAutoRedirect: false);

        string token = await AntiforgeryTestHelper.FetchVerificationTokenAsync(client, "/Katil");
        using var joinContent = new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["__RequestVerificationToken"] = token,
            ["fullName"] = "Kerem Aksoy",
            ["gradeSection"] = "5. Sınıf",
            ["fieldArea"] = "Genel Yetenek"
        });
        using var joinResp = await client.PostAsync("/Katil", joinContent);
        Assert.Equal(HttpStatusCode.Redirect, joinResp.StatusCode);

        string leaveToken = await AntiforgeryTestHelper.FetchVerificationTokenAsync(client, "/Katil");
        using var leaveContent = new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["__RequestVerificationToken"] = leaveToken
        });
        using var leaveResp = await client.PostAsync("/Katil/Cikis", leaveContent);
        Assert.Equal(HttpStatusCode.Redirect, leaveResp.StatusCode);
        Assert.Equal("/Katil", leaveResp.Headers.Location?.OriginalString);

        using var stateResp = await client.GetAsync("/api/student/state");
        Assert.Equal(HttpStatusCode.OK, stateResp.StatusCode);
        using var doc = JsonDocument.Parse(await stateResp.Content.ReadAsStringAsync());
        Assert.False(doc.RootElement.GetProperty("active").GetBoolean());
    }

    [Fact]
    public async Task TamperedAcademyProgressCookie_KeepsLockedTaskBlocked()
    {
        using var factory = new PuskulWebApplicationFactory();
        using var client = factory.CreateHttpsClient(allowAutoRedirect: false, handleCookies: false);

        using var request = new HttpRequestMessage(HttpMethod.Get, "/Akademi/Gorev/karsilastirmalar");
        request.Headers.Add("Cookie", "puskul_academy_progress=forged-cookie-value-10");

        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.Redirect, response.StatusCode);
        Assert.Equal("/Academy", response.Headers.Location?.OriginalString);
    }

    [Fact]
    public async Task StudentTelemetry_LockedTask_Returns403ForbiddenAndDoesNotRecord()
    {
        using var factory = new PuskulWebApplicationFactory();
        using var client = factory.CreateHttpsClient(allowAutoRedirect: false);

        string token = await AntiforgeryTestHelper.FetchVerificationTokenAsync(client, "/Katil");
        using var joinContent = new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["__RequestVerificationToken"] = token,
            ["fullName"] = "Elif Arslan",
            ["gradeSection"] = "7. Sınıf",
            ["fieldArea"] = "Genel Yetenek"
        });
        using var joinResp = await client.PostAsync("/Katil", joinContent);
        Assert.Equal(HttpStatusCode.Redirect, joinResp.StatusCode);

        // Attempt to forge completion on locked Task 2 and Task 10 before completing Task 1
        using var lockedTask2Resp = await client.PostAsJsonAsync("/api/telemetry/event", new
        {
            taskId = 2,
            eventType = "complete",
            elapsedSeconds = 10
        });
        Assert.Equal(HttpStatusCode.Forbidden, lockedTask2Resp.StatusCode);

        using var lockedTask10Resp = await client.PostAsJsonAsync("/api/telemetry/event", new
        {
            taskId = 10,
            eventType = "complete",
            elapsedSeconds = 10
        });
        Assert.Equal(HttpStatusCode.Forbidden, lockedTask10Resp.StatusCode);

        // Verify completedTaskIds is still empty
        using var stateResp = await client.GetAsync("/api/student/state");
        Assert.Equal(HttpStatusCode.OK, stateResp.StatusCode);
        using var stateDoc = JsonDocument.Parse(await stateResp.Content.ReadAsStringAsync());
        Assert.Empty(stateDoc.RootElement.GetProperty("completedTaskIds").EnumerateArray());

        // Unlocked Task 1 telemetry succeeds and atomically updates Students.LastActiveAtUtc
        var studentRepo = factory.Services.GetRequiredService<ProjectA.Data.Repositories.Abstractions.IStudentRepository>();
        var beforeStudent = Assert.Single(studentRepo.GetAll());
        var beforeActive = beforeStudent.LastActiveAtUtc;
        await Task.Delay(25);

        using var task1Telemetry = await client.PostAsJsonAsync("/api/telemetry/event", new
        {
            taskId = 1,
            eventType = "complete",
            elapsedSeconds = 12
        });
        Assert.Equal(HttpStatusCode.OK, task1Telemetry.StatusCode);
        var afterStudent = studentRepo.GetById(beforeStudent.Id)!;
        Assert.True(afterStudent.LastActiveAtUtc > beforeActive, "RecordEvent must atomically advance Students.LastActiveAtUtc.");
    }
}
