using Amazon.DynamoDBv2.DataModel;

namespace TaskService.Models
{
    [DynamoDBTable("Projects")]
    public class Project
    {
        [DynamoDBHashKey]
        public string ProjectId { get; set; } = Guid.NewGuid().ToString();

        [DynamoDBProperty]
        public string Name { get; set; } = string.Empty;

        [DynamoDBProperty]
        public string Description { get; set; } = string.Empty;

        [DynamoDBProperty]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [DynamoDBProperty]
        public string CreatedBy { get; set; } = string.Empty;

        [DynamoDBProperty]
        public List<string> Members { get; set; } = new List<string>();
    }
}
