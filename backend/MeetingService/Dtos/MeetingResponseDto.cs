// Dtos/MeetingResponseDto.cs
using Amazon.ChimeSDKMeetings.Model;

namespace MeetingService.Dtos
{
    public class MeetingResponseDto
    {
        public required Meeting Meeting { get; set; }
        public required Attendee Attendee { get; set; }
    }
}