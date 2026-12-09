using project_a.Domain.Entities;

namespace project_a.Data.Repositories.Abstractions;

public interface ITeacherRepository
{
    Teacher? GetByEmail(string email);
    Teacher? GetById(int id);
    Teacher Create(Teacher teacher);
}
