using TaskFlow.Application.Common.Exceptions;
using TaskFlow.Application.Common.Interfaces;
using TaskFlow.Application.Dtos.Tasks;
using TaskFlow.Domain.Entities;

namespace TaskFlow.Application.Services;

public class TaskItemService : ITaskItemService
{
    private readonly ITaskItemRepository _taskItemRepository;
    private readonly IProjectRepository _projectRepository;

    public TaskItemService(ITaskItemRepository taskItemRepository, IProjectRepository projectRepository)
    {
        _taskItemRepository = taskItemRepository;
        _projectRepository = projectRepository;
    }

    public async Task<IEnumerable<TaskItemDto>> GetAllForProjectAsync(int projectId, int userId)
    {
        await EnsureProjectOwnedByUserAsync(projectId, userId);

        var tasks = await _taskItemRepository.GetAllForProjectAsync(projectId);
        return tasks.Select(MapToDto);
    }

    public async Task<TaskItemDto> GetByIdAsync(int taskId, int userId)
    {
        var task = await GetOwnedTaskAsync(taskId, userId);
        return MapToDto(task);
    }

    public async Task<TaskItemDto> CreateAsync(CreateTaskItemDto dto, int userId)
    {
        await EnsureProjectOwnedByUserAsync(dto.ProjectId, userId);

        var task = new TaskItem
        {
            Title = dto.Title,
            Description = dto.Description,
            Status = dto.Status,
            Priority = dto.Priority,
            DueDate = dto.DueDate,
            ProjectId = dto.ProjectId,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        var created = await _taskItemRepository.AddAsync(task);
        return MapToDto(created);
    }

    public async Task<TaskItemDto> UpdateAsync(int taskId, UpdateTaskItemDto dto, int userId)
    {
        var task = await GetOwnedTaskAsync(taskId, userId);

        task.Title = dto.Title;
        task.Description = dto.Description;
        task.Status = dto.Status;
        task.Priority = dto.Priority;
        task.DueDate = dto.DueDate;
        task.UpdatedAt = DateTime.UtcNow;

        await _taskItemRepository.UpdateAsync(task);
        return MapToDto(task);
    }

    public async Task DeleteAsync(int taskId, int userId)
    {
        var task = await GetOwnedTaskAsync(taskId, userId);
        await _taskItemRepository.DeleteAsync(task);
    }

    private async Task EnsureProjectOwnedByUserAsync(int projectId, int userId)
    {
        _ = await _projectRepository.GetByIdForUserAsync(projectId, userId)
            ?? throw new NotFoundException($"Project {projectId} was not found.");
    }

    private async Task<TaskItem> GetOwnedTaskAsync(int taskId, int userId)
    {
        var task = await _taskItemRepository.GetByIdAsync(taskId)
            ?? throw new NotFoundException($"Task {taskId} was not found.");

        var project = await _projectRepository.GetByIdForUserAsync(task.ProjectId, userId)
            ?? throw new NotFoundException($"Task {taskId} was not found.");

        return task;
    }

    private static TaskItemDto MapToDto(TaskItem task)
    {
        return new TaskItemDto
        {
            Id = task.Id,
            Title = task.Title,
            Description = task.Description,
            Status = task.Status,
            Priority = task.Priority,
            DueDate = task.DueDate,
            ProjectId = task.ProjectId,
            CreatedAt = task.CreatedAt,
            UpdatedAt = task.UpdatedAt
        };
    }
}
