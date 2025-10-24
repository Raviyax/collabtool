namespace MeetingService.Models
{
    public class Attendee
    {
        public int UserId { get; set; }

        public string JoinToken { get; set; } = string.Empty;
    }
}
