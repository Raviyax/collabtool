using Amazon.DynamoDBv2;
using Amazon.DynamoDBv2.DataModel;
using Amazon.DynamoDBv2.DocumentModel;
using TaskService.Models;
using TaskService.Dtos;

namespace TaskService.Services
{
    public class ProjectService : IProjectService
    {
        private readonly DynamoDBContext _context;

        public ProjectService(IAmazonDynamoDB dynamoDb)
        {
            _context = new DynamoDBContext(dynamoDb);
        }

        public async System.Threading.Tasks.Task<IEnumerable<Project>> GetProjectsByUserAsync(string userId)
        {
            var conditions = new List<ScanCondition>
            {
                new ScanCondition("CreatedBy", ScanOperator.Equal, userId)
            };
            var createdProjects = await _context.ScanAsync<Project>(conditions).GetRemainingAsync();

            conditions = new List<ScanCondition>
            {
                new ScanCondition("Members", ScanOperator.Contains, userId)
            };
            var memberProjects = await _context.ScanAsync<Project>(conditions).GetRemainingAsync();

            return createdProjects.Union(memberProjects).Distinct();
        }

        public async System.Threading.Tasks.Task<Project?> GetProjectByIdAsync(string projectId)
        {
            return await _context.LoadAsync<Project>(projectId);
        }

        public async System.Threading.Tasks.Task<Project> CreateProjectAsync(CreateProjectRequest request)
        {
            var project = new Project
            {
                Name = request.Name,
                Description = request.Description,
                CreatedBy = request.CreatedBy,
                Members = new List<string> { request.CreatedBy }
            };

            await _context.SaveAsync(project);
            return project;
        }

        public async System.Threading.Tasks.Task<Project?> UpdateProjectAsync(string projectId, Project project)
        {
            var existing = await _context.LoadAsync<Project>(projectId);
            if (existing == null) return null;

            existing.Name = project.Name;
            existing.Description = project.Description;
            await _context.SaveAsync(existing);
            return existing;
        }

        public async System.Threading.Tasks.Task<Project?> AddMemberToProjectAsync(string projectId, string userId)
        {
            var project = await _context.LoadAsync<Project>(projectId);
            if (project == null || project.Members.Contains(userId)) return project;

            project.Members.Add(userId);
            await _context.SaveAsync(project);
            return project;
        }

        public async System.Threading.Tasks.Task<Project?> RemoveMemberFromProjectAsync(string projectId, string userId)
        {
            var project = await _context.LoadAsync<Project>(projectId);
            if (project == null) return null;

            project.Members.Remove(userId);
            await _context.SaveAsync(project);
            return project;
        }

        public async System.Threading.Tasks.Task<bool> DeleteProjectAsync(string projectId)
        {
            var project = await _context.LoadAsync<Project>(projectId);
            if (project == null) return false;

            await _context.DeleteAsync(project);
            return true;
        }

        public async System.Threading.Tasks.Task<IEnumerable<Project>> GetAllProjectsAsync()
        {
            var conditions = new List<ScanCondition>();
            var allProjects = await _context.ScanAsync<Project>(conditions).GetRemainingAsync();
            return allProjects;
        }
    }
}
