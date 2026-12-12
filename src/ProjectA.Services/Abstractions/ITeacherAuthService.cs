using ProjectA.Domain.Entities;
using ProjectA.Services.DTOs;

namespace ProjectA.Services.Abstractions;

public interface ITeacherAuthService
{
    ServiceResult<Teacher> Register(string fullName, string email, string password);
    ServiceResult<Teacher> Authenticate(string email, string password);
    Teacher? GetById(int teacherId);
}
