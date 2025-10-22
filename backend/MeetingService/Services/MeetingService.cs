using Amazon.ChimeSDKMeetings;
using Amazon.ChimeSDKMeetings.Model;
using Amazon.DynamoDBv2;
using Amazon.DynamoDBv2.DataModel;
using MeetingService.Dtos
using MeetingService.Models;
using MeetingService.Services.Interfaces;

namespace MeetingService.Services
{
    public class MeetingService : IMeetingService
    {
        private readonly AmazonChimeSDKMeetingsClient _chimeClient;
        private readonly DynamoDBContext _dbContext;

        public MeetingService(IAmazonDynamoDB dynamoDb)
        {
            _chimeClient = new AmazonChimeSDKMeetingsClient();
            _dbContext = new DynamoDBContext(dynamoDb);
        }

        public async Task<MeetingResponseDto> CreateMeetingAsync(CreateMeetingRequestDto request)
        {
            var chimeResponse = await _chimeClient.CreateMeetingAsync(new CreateMeetingRequest
            {
                ClientRequestId = Guid.NewGuid().ToString(),
                MediaRegion = "us-east-1",
            });

            var meeting = new Meeting
            {
                MeetingId = chimeResponse.Meeting.MeetingId,
                ExternalMeetingId = chimeResponse.Meeting.ExternalMeetingId,
                OrganizerId = request.OrganizerId,
                Title = request.Title,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            await _dbContext.SaveAsync(meeting);

            return new MeetingResponseDto
            {
                MeetingId = meeting.MeetingId,
                ExternalMeetingId = meeting.ExternalMeetingId,
                Title = meeting.Title,
                OrganizerId = meeting.OrganizerId
            };
        }
    
        }
    }
}
