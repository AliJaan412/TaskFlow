using TaskFlow.Application.Common.Exceptions;
using TaskFlow.Application.Common.Interfaces;
using TaskFlow.Application.Dtos.Projects;
using TaskFlow.Domain.Entities;

namespace TaskFlow.Application.Services;

public class ProjectService : IProjectService
{
    private readonly IProjectRepository _projectRepository;

    public ProjectService(IProjectRepository projectRepository)
    {
        _projectRepository = projectRepository;
    }

    public async Task<IEnumerable<ProjectDto>> GetAllForUserAsync(int userId)
    {
        var projects = await _projectRepository.GetAllForUserAsync(userId);
        return projects.Select(MapToDto);
    }

    public async Task<ProjectDto> GetByIdAsync(int projectId, int userId)
    {
        var project = await _projectRepository.GetByIdForUserAsync(projectId, userId)
            ?? throw new NotFoundException($"Project {projectId} was not found.");

        return MapToDto(project);
    }

    public async Task<ProjectDto> CreateAsync(CreateProjectDto dto, int userId)
    {
        var project = new Project
        {
            Name = dto.Name,
            Description = dto.Description,
            UserId = userId,
            CreatedAt = DateTime.UtcNow
        };

        var created = await _projectRepository.AddAsync(project);
        return MapToDto(created);
    }

    public async Task<ProjectDto> UpdateAsync(int projectId, UpdateProjectDto dto, int userId)
    {
        var project = await _projectRepository.GetByIdForUserAsync(projectId, userId)
            ?? throw new NotFoundException($"Project {projectId} was not found.");

        project.Name = dto.Name;
        project.Description = dto.Description;

        await _projectRepository.UpdateAsync(project);
        return MapToDto(project);
    }

    public async Task DeleteAsync(int projectId, int userId)
    {
        var project = await _projectRepository.GetByIdForUserAsync(projectId, userId)
            ?? throw new NotFoundException($"Project {projectId} was not found.");

        await _projectRepository.DeleteAsync(project);
    }

    private static ProjectDto MapToDto(Project project)
    {
        return new ProjectDto
        {
            Id = project.Id,
            Name = project.Name,
            Description = project.Description,
            CreatedAt = project.CreatedAt,
            TaskCount = project.Tasks?.Count ?? 0
        };
    }
}
