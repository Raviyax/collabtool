using Amazon.DynamoDBv2;
using TaskService.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Configure AWS DynamoDB 

builder.Services.AddAWSService<IAmazonDynamoDB>();
builder.Services.AddScoped<ITaskService, TaskService.Services.TaskService>();
builder.Services.AddScoped<IProjectService, ProjectService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
