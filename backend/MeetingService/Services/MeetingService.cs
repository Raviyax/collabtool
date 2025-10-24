using Amazon.ChimeSDKMeetings;
using Amazon.ChimeSDKMeetings.Model;
using Amazon.DynamoDBv2.DataModel;
using MeetingService.DTOs;
using MeetingService.Models;
using System;
using System.Threading.Tasks;

namespace MeetingService.Services
{
    public class MeetingService : IMeetingService
    {
        private readonly IAmazonChimeSDKMeetings _chimeClient;
        private readonly IDynamoDBContext _db;

        public MeetingService(IAmazonChimeSDKMeetings chimeClient, IDynamoDBContext db)
        {
            _chimeClient = chimeClient;
            _db = db;
        }

        public async Task<MeetingResponseDto> CreateMeetingAsync(CreateMeetingRequestDto request)
        {
            var chimeResponse = await _chimeClient.CreateMeetingAsync(new CreateMeetingRequest
            {
                ClientRequestToken = Guid.NewGuid().ToString(),
                MediaRegion = "us-east-1"
            });

            var meeting = new Meeting
            {
                MeetingId = chimeResponse.Meeting.MeetingId,
                Title = request.Title,
                OrganizerUserId = request.OrganizerUserId
            };

            await _db.SaveAsync(meeting);

            return new MeetingResponseDto
            {
                MeetingId = meeting.MeetingId,
                JoinToken = meeting.MeetingId
            };
        }
    }
}
