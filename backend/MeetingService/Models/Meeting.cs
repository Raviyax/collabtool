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
        public string CreatedBy { get; set; } = string.Empty;

        [DynamoDBProperty]
        public List<string> Attendees { get; set; } = new List<string>();

        [DynamoDBProperty]
        public string ChimeMeetingId { get; set; } = string.Empty;
    }
}

