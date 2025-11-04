using Amazon.Lambda.Core;
using Amazon.Lambda.DynamoDBEvents;
using Amazon.DynamoDBv2;
using Amazon.DynamoDBv2.Model;
using Amazon.SimpleEmail;
using Amazon.SimpleEmail.Model;
using Amazon.DynamoDBv2.DocumentModel;
using System.Text.Json;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

[assembly: LambdaSerializer(typeof(Amazon.Lambda.Serialization.SystemTextJson.DefaultLambdaJsonSerializer))]

namespace TaskUpdateLambda;

public class Function
{
    private readonly AmazonDynamoDBClient _dynamoDb = new();
    private readonly AmazonSimpleEmailServiceClient _ses = new();

    // Change these to match your table names
    private const string ProjectsTable = "Projects";

    public async Task FunctionHandler(DynamoDBEvent dynamoEvent, ILambdaContext context)
    {
        foreach (var record in dynamoEvent.Records)
        {
            //Only run when a new task is created
            if (record.EventName != "INSERT") continue;

            var newImage = record.Dynamodb.NewImage;
            if (newImage == null) continue;

            //Extract values from new task record
            string taskId = newImage["TaskId"].S;
            string projectId = newImage["ProjectId"].S;
            string taskName = newImage.ContainsKey("TaskName") ? newImage["TaskName"].S : "(Unnamed Task)";
            string createdBy = newImage.ContainsKey("CreatedBy") ? newImage["CreatedBy"].S : "";

            context.Logger.LogInformation($"New Task Created: {taskId} : {taskName} by {createdBy}");

            //Fetch project details from Projects table
            var project = await GetProjectAsync(projectId);

            if (project == null || !project.ContainsKey("Members"))
            {
                context.Logger.LogWarning($"No members found for project {projectId}");
                continue;
            }

            // Extract project members
            var membersList = project["Members"].L.Select(m => m.S).ToList();

            // Exclude task creator from the recipients
            var recipients = membersList.Where(m => m != createdBy).ToList();

            if (!recipients.Any())
            {
                context.Logger.LogWarning("No recipients to notify (only creator in project)");
                continue;
            }

            //Send Email
            string subject = $"New Task Created: {taskName}";
            string body = $"A new task \"{taskName}\" has been created in Project {projectId}.";

            await SendEmailNotificationAsync(recipients, subject, body);

            context.Logger.LogInformation($"Notification sent for new task {taskName} to {recipients.Count} users ?");
        }
    }

    private async Task<Dictionary<string, AttributeValue>?> GetProjectAsync(string projectId)
    {
        var response = await _dynamoDb.GetItemAsync(new GetItemRequest
        {
            TableName = ProjectsTable,
            Key = new Dictionary<string, AttributeValue>
            {
                { "ProjectId", new AttributeValue(projectId) }
            }
        });

        return response.Item.Any() ? response.Item : null;
    }

    private async Task SendEmailNotificationAsync(List<string> toEmails, string subject, string message)
    {
        var request = new SendEmailRequest
        {
            Source = "your-verified-email@example.com", //Must be verified in SES
            Destination = new Destination
            {
                ToAddresses = toEmails
            },
            Message = new Message
            {
                Subject = new Content(subject),
                Body = new Body
                {
                    Text = new Content(message)
                }
            }
        };

        await _ses.SendEmailAsync(request);
    }
}

/* Install Those From Nuget Packages */

//dotnet add package Amazon.Lambda.Core 
//dotnet add package Amazon.Lambda.DynamoDBEvents 
//dotnet add package Amazon.Lambda.Serialization.SystemTextJson 
//dotnet add package AWSSDK.DynamoDBv2
//dotnet add package AWSSDK.SimpleEmail
//dotnet add package Amazon.Lambda.Tools

