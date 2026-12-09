using project_a.Domain.Entities;
using project_a.Services.DTOs;

namespace project_a.Services.Abstractions;

public interface ITeacherAuthService
{
    ServiceResult<Teacher> Register(string fullName, string email, string password);
    ServiceResult<Teacher> Authenticate(string email, string password);
    Teacher? GetById(int teacherId);
}
