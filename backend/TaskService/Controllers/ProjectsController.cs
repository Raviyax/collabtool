using Microsoft.AspNetCore.Mvc;
using TaskService.Models;
using TaskService.Services;
using TaskService.Dtos;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;



namespace TaskService.Controllers
{
    [ApiController]
    [Route("api/taskservice/[controller]")]
    [Authorize]
    public class ProjectsController : ControllerBase
    {
        private readonly IProjectService _projectService;

        public ProjectsController(IProjectService projectService)
        {
            _projectService = projectService;
        }

        [HttpGet("user/{userId}")]
        public async Task<ActionResult<IEnumerable<Project>>> GetProjectsByUser(string userId)
        {
            var projects = await _projectService.GetProjectsByUserAsync(userId);
            return Ok(projects);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Project>> GetProject(string id)
        {
            var project = await _projectService.GetProjectByIdAsync(id);
            if (project == null) return NotFound();
            return Ok(project);
        }

        [HttpPost]
        public async Task<ActionResult<Project>> CreateProject(CreateProjectRequest request)
        {
            var project = await _projectService.CreateProjectAsync(request);
            return CreatedAtAction(nameof(GetProject), new { id = project.ProjectId }, project);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<Project>> UpdateProject(string id, Project project)
        {
            var updated = await _projectService.UpdateProjectAsync(id, project);
            if (updated == null) return NotFound();
            return Ok(updated);
        }

        [HttpPost("{id}/members")]
        public async Task<ActionResult<Project>> AddMember(string id, AddMemberRequest request)
        {
            var project = await _projectService.AddMemberToProjectAsync(id, request.UserId);
            if (project == null) return NotFound();
            return Ok(project);
        }

        [HttpDelete("{id}/members/{userId}")]
        public async Task<ActionResult<Project>> RemoveMember(string id, string userId)
        {
            var project = await _projectService.RemoveMemberFromProjectAsync(id, userId);
            if (project == null) return NotFound();
            return Ok(project);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProject(string id)
        {
            var deleted = await _projectService.DeleteProjectAsync(id);
            if (!deleted) return NotFound();
            return NoContent();
        }

        [HttpGet("all")]
        public async Task<ActionResult<IEnumerable<Project>>> GetAllProjects()
        {
            var projects = await _projectService.GetAllProjectsAsync();
            return Ok(projects);
        }

        [HttpPost("{id}/meetings/start")]
        public async Task<ActionResult<MeetingJoinInfo>> StartMeeting(string id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userName = User.FindFirstValue(ClaimTypes.Name);

            if (userId is null || userName is null)
                return Problem(
                    statusCode: StatusCodes.Status401Unauthorized,
                    detail: "User identity missing from token."
                );

            var result = await _projectService.StartMeetingAsync(id, userId, userName);

            if (result is null)
                return Problem(
                    statusCode: StatusCodes.Status400BadRequest,
                    detail: "Failed to start or join meeting. Ensure you are a project member."
                );

            return Ok(result);
        }



        [HttpDelete("{id}/meetings")]
        public async Task<IActionResult> EndMeeting(string id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized("Invalid token.");
            }

            var success = await _projectService.EndMeetingAsync(id, userId);
            if (!success)
            {
                return BadRequest("Failed to end meeting.");
            }
            return NoContent();
        }
    }
}