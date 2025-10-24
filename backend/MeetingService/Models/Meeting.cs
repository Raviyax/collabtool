using Amazon.DynamoDBv2.DataModel;
using System;

namespace MeetingService.Models
{
    [DynamoDBTable("Meetings")]
    public class Meeting
    {
        [DynamoDBHashKey]
        public string MeetingId { get; set; }

        [DynamoDBProperty]
        public string Title { get; set; } = string.Empty;

        [DynamoDBProperty]
        public int OrganizerUserId { get; set; }

        [DynamoDBProperty]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

      //  [DynamoDBProperty]
      //  public List<Attendee> Attendees { get; set; } = new();
    }
}
