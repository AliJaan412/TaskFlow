using TaskFlow.Domain.Entities;

namespace TaskFlow.Application.Common.Interfaces;

public interface IProjectRepository
{
    Task<IEnumerable<Project>> GetAllForUserAsync(int userId);
    Task<Project?> GetByIdForUserAsync(int id, int userId);
    Task<Project> AddAsync(Project project);
    Task UpdateAsync(Project project);
    Task DeleteAsync(Project project);
}
