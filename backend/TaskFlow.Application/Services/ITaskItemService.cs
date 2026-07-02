using TaskFlow.Application.Dtos.Tasks;

namespace TaskFlow.Application.Services;

public interface ITaskItemService
{
    Task<IEnumerable<TaskItemDto>> GetAllForProjectAsync(int projectId, int userId);
    Task<TaskItemDto> GetByIdAsync(int taskId, int userId);
    Task<TaskItemDto> CreateAsync(CreateTaskItemDto dto, int userId);
    Task<TaskItemDto> UpdateAsync(int taskId, UpdateTaskItemDto dto, int userId);
    Task DeleteAsync(int taskId, int userId);
}
