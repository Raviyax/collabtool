using Amazon.DynamoDBv2;
using Amazon.DynamoDBv2.DataModel;
using Amazon.DynamoDBv2.DocumentModel;
using TaskService.Models;

namespace TaskService.Services
{
    public class TaskService : ITaskService
    {
        private readonly DynamoDBContext _context;

        public TaskService(IAmazonDynamoDB dynamoDb)
        {
            _context = new DynamoDBContext(dynamoDb);
        }

        public async System.Threading.Tasks.Task<Models.Task> GetTaskAsync(string taskId)
        {
            return await _context.LoadAsync<Models.Task>(taskId);
        }

        public async System.Threading.Tasks.Task<IEnumerable<Models.Task>> GetTasksByProjectAsync(string projectId)
        {
            var conditions = new List<ScanCondition>
            {
                new ScanCondition("ProjectId", ScanOperator.Equal, projectId)
            };
            return await _context.ScanAsync<Models.Task>(conditions).GetRemainingAsync();
        }

        public async System.Threading.Tasks.Task<Models.Task> CreateTaskAsync(Models.Task task)
        {
            await _context.SaveAsync(task);
            return task;
        }

        public async System.Threading.Tasks.Task<Models.Task> UpdateTaskAsync(Models.Task task)
        {
            await _context.SaveAsync(task);
            return task;
        }

        public async System.Threading.Tasks.Task DeleteTaskAsync(string taskId)
        {
            await _context.DeleteAsync<Models.Task>(taskId);
        }
    }
}