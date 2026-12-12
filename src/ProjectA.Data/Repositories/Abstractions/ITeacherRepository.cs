using ProjectA.Domain.Entities;

namespace ProjectA.Data.Repositories.Abstractions;

public interface ITeacherRepository
{
    Teacher? GetByEmail(string email);
    Teacher? GetById(int id);
    Teacher Create(Teacher teacher);
}
