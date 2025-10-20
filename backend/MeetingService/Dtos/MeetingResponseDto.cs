namespace MeetingService.Dtos
{
    public class MeetingResponseDto
    {
        public string MeetingId { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string CreatedBy { get; set; } = string.Empty;
        public List<string> Attendees { get; set; } = new List<string>();
        public string ChimeMeetingId { get; set; } = string.Empty;
    }
}
