using Moq;
using TaskFlow.Application.Common.Exceptions;
using TaskFlow.Application.Common.Interfaces;
using TaskFlow.Application.Dtos.Tasks;
using TaskFlow.Application.Services;
using TaskFlow.Domain.Entities;
using TaskFlow.Domain.Enums;

namespace TaskFlow.Api.Tests.Services;

public class TaskItemServiceTests
{
    private readonly Mock<ITaskItemRepository> _taskItemRepository = new();
    private readonly Mock<IProjectRepository> _projectRepository = new();
    private readonly TaskItemService _sut;

    public TaskItemServiceTests()
    {
        _sut = new TaskItemService(_taskItemRepository.Object, _projectRepository.Object);
    }

    private static Project OwnedProject(int id, int userId) => new()
    {
        Id = id,
        UserId = userId,
        Name = "Project " + id
    };

    [Fact]
    public async Task CreateAsync_WhenProjectIsOwnedByUser_CreatesAndReturnsTask()
    {
        const int userId = 1;
        const int projectId = 10;
        var dto = new CreateTaskItemDto
        {
            Title = "Write tests",
            Description = "Cover the task service",
            Status = TaskItemStatus.ToDo,
            Priority = TaskItemPriority.High,
            ProjectId = projectId
        };

        _projectRepository
            .Setup(r => r.GetByIdForUserAsync(projectId, userId))
            .ReturnsAsync(OwnedProject(projectId, userId));

        _taskItemRepository
            .Setup(r => r.AddAsync(It.IsAny<TaskItem>()))
            .ReturnsAsync((TaskItem t) => { t.Id = 99; return t; });

        var result = await _sut.CreateAsync(dto, userId);

        Assert.Equal(99, result.Id);
        Assert.Equal(dto.Title, result.Title);
        Assert.Equal(dto.Priority, result.Priority);
        Assert.Equal(projectId, result.ProjectId);
        _taskItemRepository.Verify(r => r.AddAsync(It.Is<TaskItem>(t => t.Title == dto.Title)), Times.Once);
    }

    [Fact]
    public async Task CreateAsync_WhenProjectNotOwnedByUser_ThrowsNotFoundException()
    {
        const int userId = 1;
        const int projectId = 10;
        var dto = new CreateTaskItemDto { Title = "Write tests", ProjectId = projectId };

        _projectRepository
            .Setup(r => r.GetByIdForUserAsync(projectId, userId))
            .ReturnsAsync((Project?)null);

        await Assert.ThrowsAsync<NotFoundException>(() => _sut.CreateAsync(dto, userId));
        _taskItemRepository.Verify(r => r.AddAsync(It.IsAny<TaskItem>()), Times.Never);
    }

    [Fact]
    public async Task GetAllForProjectAsync_WhenProjectOwnedByUser_ReturnsMappedTasks()
    {
        const int userId = 1;
        const int projectId = 10;

        _projectRepository
            .Setup(r => r.GetByIdForUserAsync(projectId, userId))
            .ReturnsAsync(OwnedProject(projectId, userId));

        _taskItemRepository
            .Setup(r => r.GetAllForProjectAsync(projectId))
            .ReturnsAsync(new List<TaskItem>
            {
                new() { Id = 1, Title = "A", ProjectId = projectId, Status = TaskItemStatus.ToDo },
                new() { Id = 2, Title = "B", ProjectId = projectId, Status = TaskItemStatus.Done }
            });

        var result = (await _sut.GetAllForProjectAsync(projectId, userId)).ToList();

        Assert.Equal(2, result.Count);
        Assert.Contains(result, t => t.Title == "A");
        Assert.Contains(result, t => t.Title == "B");
    }

    [Fact]
    public async Task GetAllForProjectAsync_WhenProjectNotOwnedByUser_ThrowsNotFoundException()
    {
        const int userId = 1;
        const int projectId = 10;

        _projectRepository
            .Setup(r => r.GetByIdForUserAsync(projectId, userId))
            .ReturnsAsync((Project?)null);

        await Assert.ThrowsAsync<NotFoundException>(() => _sut.GetAllForProjectAsync(projectId, userId));
    }

    [Fact]
    public async Task UpdateAsync_WhenTaskDoesNotExist_ThrowsNotFoundException()
    {
        const int userId = 1;
        const int taskId = 5;
        var dto = new UpdateTaskItemDto { Title = "Updated" };

        _taskItemRepository
            .Setup(r => r.GetByIdAsync(taskId))
            .ReturnsAsync((TaskItem?)null);

        await Assert.ThrowsAsync<NotFoundException>(() => _sut.UpdateAsync(taskId, dto, userId));
    }

    [Fact]
    public async Task UpdateAsync_WhenTaskBelongsToAnotherUsersProject_ThrowsNotFoundException()
    {
        const int userId = 1;
        const int taskId = 5;
        const int projectId = 10;
        var dto = new UpdateTaskItemDto { Title = "Updated" };

        _taskItemRepository
            .Setup(r => r.GetByIdAsync(taskId))
            .ReturnsAsync(new TaskItem { Id = taskId, ProjectId = projectId, Title = "Original" });

        _projectRepository
            .Setup(r => r.GetByIdForUserAsync(projectId, userId))
            .ReturnsAsync((Project?)null);

        await Assert.ThrowsAsync<NotFoundException>(() => _sut.UpdateAsync(taskId, dto, userId));
    }

    [Fact]
    public async Task UpdateAsync_WhenTaskIsOwnedByUser_UpdatesAndReturnsTask()
    {
        const int userId = 1;
        const int taskId = 5;
        const int projectId = 10;
        var dueDate = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc);
        var dto = new UpdateTaskItemDto
        {
            Title = "Updated title",
            Description = "Updated description",
            Status = TaskItemStatus.InProgress,
            Priority = TaskItemPriority.Low,
            DueDate = dueDate
        };

        var existingTask = new TaskItem { Id = taskId, ProjectId = projectId, Title = "Original" };

        _taskItemRepository.Setup(r => r.GetByIdAsync(taskId)).ReturnsAsync(existingTask);
        _projectRepository
            .Setup(r => r.GetByIdForUserAsync(projectId, userId))
            .ReturnsAsync(OwnedProject(projectId, userId));

        var result = await _sut.UpdateAsync(taskId, dto, userId);

        Assert.Equal(dto.Title, result.Title);
        Assert.Equal(dto.Description, result.Description);
        Assert.Equal(dto.Status, result.Status);
        Assert.Equal(dto.Priority, result.Priority);
        Assert.Equal(dueDate, result.DueDate);
        _taskItemRepository.Verify(r => r.UpdateAsync(existingTask), Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_WhenTaskIsOwnedByUser_DeletesTask()
    {
        const int userId = 1;
        const int taskId = 5;
        const int projectId = 10;
        var existingTask = new TaskItem { Id = taskId, ProjectId = projectId, Title = "Original" };

        _taskItemRepository.Setup(r => r.GetByIdAsync(taskId)).ReturnsAsync(existingTask);
        _projectRepository
            .Setup(r => r.GetByIdForUserAsync(projectId, userId))
            .ReturnsAsync(OwnedProject(projectId, userId));

        await _sut.DeleteAsync(taskId, userId);

        _taskItemRepository.Verify(r => r.DeleteAsync(existingTask), Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_WhenTaskDoesNotExist_ThrowsNotFoundException()
    {
        const int userId = 1;
        const int taskId = 5;

        _taskItemRepository.Setup(r => r.GetByIdAsync(taskId)).ReturnsAsync((TaskItem?)null);

        await Assert.ThrowsAsync<NotFoundException>(() => _sut.DeleteAsync(taskId, userId));
        _taskItemRepository.Verify(r => r.DeleteAsync(It.IsAny<TaskItem>()), Times.Never);
    }
}
