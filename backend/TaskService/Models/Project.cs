//using Amazon.DynamoDBv2.DataModel;
namespace TaskService.Models

{
    // [DynamoDBTable("Projects")] // Uncomment this line to link with your DynamoDB table
    public class Project
    {
        // [DynamoDBHashKey] // Primary key in DynamoDB
        public string ProjectId { get; set; } = Guid.NewGuid().ToString();  

        // [DynamoDBProperty]
        public string Name { get; set; }

        // [DynamoDBProperty]
        public string Description { get; set; } = string.Empty;

        // [DynamoDBProperty]
        public DateTime CreatedAt { get; set; }

        // [DynamoDBProperty]
        public int OwnerId { get; set; }
    }
}
