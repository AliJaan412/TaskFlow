using System.ComponentModel.DataAnnotations;

namespace TaskFlow.Application.Dtos.Projects;

public class UpdateProjectDto
{
    [Required]
    [StringLength(150, MinimumLength = 1)]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? Description { get; set; }
}
