namespace MeetingService.Dtos
{
    public class MeetingResponseDto
    {
        public string MeetingId { get; set; } = string.Empty;
        public string ExternalMeetingId { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string OrganizerId { get; set; } = string.Empty;
    }
}
