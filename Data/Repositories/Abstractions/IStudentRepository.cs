using project_a.Domain.Entities;

namespace project_a.Data.Repositories.Abstractions;

public interface IStudentRepository
{
    Student? GetById(int id);
    Student? FindInClassroom(int classroomId, string fullName, string gradeSection);
    IReadOnlyList<Student> GetByClassroomId(int classroomId);
    Student Create(Student student);
    void TouchLastActive(int studentId, DateTime utcNow);
    bool Delete(int studentId, int classroomId);
}
