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
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _configuration;

        public ProjectService(IAmazonDynamoDB dynamoDb, IHttpClientFactory httpClientFactory, IConfiguration configuration)
        {
            _context = new DynamoDBContext(dynamoDb);
            _httpClientFactory = httpClientFactory;
            _configuration = configuration;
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

        public async Task<MeetingJoinInfo?> StartMeetingAsync(string projectId, string userId, string userName)
        {
            var project = await _context.LoadAsync<Project>(projectId);
            if (project == null || !project.Members.Contains(userId))
            {
                // Not found or user is not a member
                return null;
            }

            if (project.ActiveMeeting != null)
            {
                // A meeting is already active, treat this as a join request
                return await JoinMeetingAsync(projectId, userId, userName);
            }

            // 1. Call MeetingService to create a new meeting
            var meetingServiceUrl = _configuration["ServiceUrls:MeetingService"];
            var httpClient = _httpClientFactory.CreateClient();

            var requestBody = new { meetingName = projectId, attendeeName = userName };
            var response = await httpClient.PostAsJsonAsync($"{meetingServiceUrl}/api/meetings/join", requestBody);

            if (!response.IsSuccessStatusCode)
            {
                // Failed to create meeting in Chime
                return null;
            }

            var joinInfo = await response.Content.ReadFromJsonAsync<MeetingJoinInfo>();
            if (joinInfo == null) return null;

            // 2. Update the project in DynamoDB with the active meeting info
            project.ActiveMeeting = new ActiveMeetingInfo
            {
                ChimeMeetingId = joinInfo.Meeting.MeetingId,
                ApplicationMeetingId = joinInfo.Meeting.ExternalMeetingId // Should be the projectId
            };

            await _context.SaveAsync(project);

            // 3. Return the join info to the controller
            return joinInfo;
        }

        public async Task<MeetingJoinInfo?> JoinMeetingAsync(string projectId, string userId, string userName)
        {
            var project = await _context.LoadAsync<Project>(projectId);
            if (project == null || !project.Members.Contains(userId))
            {
                return null; // Project not found or user is not a member
            }

            if (project.ActiveMeeting == null)
            {
                // No active meeting to join. Could throw an error or start a new one.
                // For this logic, we assume the frontend prevents this call.
                return null;
            }

            // Call MeetingService to get a new attendee token for the EXISTING meeting
            var meetingServiceUrl = _configuration["ServiceUrls:MeetingService"];
            var httpClient = _httpClientFactory.CreateClient();

            // The meetingName is the projectId
            var requestBody = new { meetingName = projectId, attendeeName = userName };
            var response = await httpClient.PostAsJsonAsync($"{meetingServiceUrl}/api/meetings/join", requestBody);

            if (!response.IsSuccessStatusCode) return null;

            return await response.Content.ReadFromJsonAsync<MeetingJoinInfo>();
        }

        public async Task<bool> EndMeetingAsync(string projectId, string userId)
        {
            var project = await _context.LoadAsync<Project>(projectId);
            if (project == null || !project.Members.Contains(userId))
            {
                return false; // Not authorized or project not found
            }

            if (project.ActiveMeeting == null)
            {
                return true; // No meeting was active, so it's "ended"
            }

            // 1. Call MeetingService to delete the Chime meeting
            var meetingServiceUrl = _configuration["ServiceUrls:MeetingService"];
            var httpClient = _httpClientFactory.CreateClient();

            // The meetingName to delete is the projectId
            var response = await httpClient.DeleteAsync($"{meetingServiceUrl}/api/meetings/{projectId}");

            // We proceed even if the deletion fails (e.g., meeting already ended in Chime)

            // 2. Clear the active meeting info from our project in DynamoDB
            project.ActiveMeeting = null;
            await _context.SaveAsync(project);

            return true;
        }
    }
}
