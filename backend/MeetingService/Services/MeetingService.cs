using Amazon.ChimeSDKMeetings;
using Amazon.ChimeSDKMeetings.Model;
using Amazon.DynamoDBv2;
using Amazon.DynamoDBv2.DataModel;
using MeetingService.Models;
using MeetingService.Dtos;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MeetingService.Services
{
    public class MeetingService : IMeetingService
    {
        private readonly DynamoDBContext _context;
        private readonly AmazonChimeSDKMeetingsClient _chimeClient;

        public MeetingService(IAmazonDynamoDB dynamoDb)
        {
            _context = new DynamoDBContext(dynamoDb);
            _chimeClient = new AmazonChimeSDKMeetingsClient(Amazon.RegionEndpoint.USEast1);
        }

        public async Task<Meeting> CreateMeetingAsync(CreateMeetingRequest request)
        {
            var chimeMeeting = await _chimeClient.CreateMeetingAsync(new CreateMeetingRequest
            {
                ClientRequestToken = Guid.NewGuid().ToString(),
                MediaRegion = "us-east-1"
            });

            var meeting = new Meeting
            {
                Title = request.Title,
                CreatedBy = request.CreatedBy,
                Attendees = new List<string> { request.CreatedBy },
                ChimeMeetingId = chimeMeeting.Meeting.MeetingId
            };

            await _context.SaveAsync(meeting);
            return meeting;
        }

        // Other methods left unimplemented
        public Task<Meeting?> GetMeetingAsync(string meetingId)
        {

        }
        public Task<List<Meeting>> GetAllMeetingsAsync()
        {


        }
        public Task<Attendee> AddAttendeeAsync(string meetingId, AddAttendeeRequest request)
        {


        }
    }
}

