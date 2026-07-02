using TaskFlow.Application.Dtos.Projects;

namespace TaskFlow.Application.Services;

public interface IProjectService
{
    Task<IEnumerable<ProjectDto>> GetAllForUserAsync(int userId);
    Task<ProjectDto> GetByIdAsync(int projectId, int userId);
    Task<ProjectDto> CreateAsync(CreateProjectDto dto, int userId);
    Task<ProjectDto> UpdateAsync(int projectId, UpdateProjectDto dto, int userId);
    Task DeleteAsync(int projectId, int userId);
}
