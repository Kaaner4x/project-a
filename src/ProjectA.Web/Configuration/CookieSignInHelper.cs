using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using ProjectA.Domain.Entities;

namespace ProjectA.Web.Configuration;

public static class CookieSignInHelper
{
    public static Task SignInAsync(HttpContext httpContext, Teacher teacher)
    {
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, teacher.Id.ToString()),
            new(ClaimTypes.Name, teacher.FullName),
            new(ClaimTypes.Email, teacher.Email),
            new(ClaimTypes.Role, string.IsNullOrWhiteSpace(teacher.Role) ? "Teacher" : teacher.Role),
            new("SecurityStamp", teacher.SecurityStamp ?? string.Empty)
        };

        var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        return httpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            new ClaimsPrincipal(identity),
            new AuthenticationProperties { IsPersistent = true });
    }
}
