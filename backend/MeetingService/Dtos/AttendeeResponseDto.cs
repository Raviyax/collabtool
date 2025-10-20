namespace MeetingService.Dtos
{
    public class AttendeeResponseDto
    {
        public string AttendeeId { get; set; } = string.Empty;
        public string UserId { get; set; } = string.Empty;
        public string MeetingId { get; set; } = string.Empty;
        public string ChimeAttendeeId { get; set; } = string.Empty;
    }
}
