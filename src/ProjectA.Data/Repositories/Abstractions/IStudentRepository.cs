using ProjectA.Domain.Entities;

namespace ProjectA.Data.Repositories.Abstractions;

public interface IStudentRepository
{
    Student? GetById(int id);
    Student? FindInClassroom(int classroomId, string fullName, string gradeSection);
    IReadOnlyList<Student> GetByClassroomId(int classroomId);
    IReadOnlyList<Student> GetAll();
    Student Create(Student student);
    void TouchLastActive(int studentId, DateTime utcNow);
    void UpdatePinHash(int studentId, string pinHash);
    bool UpdateFullName(int studentId, int classroomId, string newFullName);
    bool Delete(int studentId, int classroomId);
}
