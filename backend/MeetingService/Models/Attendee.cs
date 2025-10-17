using Amazon.DynamoDBv2.DataModel;
using System;

namespace MeetingService.Models
{
    [DynamoDBTable("Attendees")]
    public class Attendee
    {
        [DynamoDBHashKey]
        public string AttendeeId { get; set; } = Guid.NewGuid().ToString();

        [DynamoDBProperty]
        public string MeetingId { get; set; } = string.Empty;

        [DynamoDBProperty]
        public string UserId { get; set; } = string.Empty;

        [DynamoDBProperty]
        public string ChimeAttendeeId { get; set; } = string.Empty;
    }
}
