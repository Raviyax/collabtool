using Amazon.DynamoDBv2.DataModel;
using System;
using System.Collections.Generic;

namespace MeetingService.Models
{
    [DynamoDBTable("Meetings")]
    public class Meeting
    {
        [DynamoDBHashKey]
        public string MeetingId { get; set; } = Guid.NewGuid().ToString();

        [DynamoDBProperty]
        public string Title { get; set; } = string.Empty;

        [DynamoDBProperty]
        public string OrganizerId { get; set; } = string.Empty;

        [DynamoDBProperty]
        public string ExternalMeetingId { get; set; } = string.Empty;

        [DynamoDBProperty]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [DynamoDBProperty]
        public bool IsActive { get; set; } = true;

        [DynamoDBProperty]
        public List<string> AttendeeIds { get; set; } = new();
    }
}
