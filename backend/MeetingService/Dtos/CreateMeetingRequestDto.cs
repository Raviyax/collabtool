namespace MeetingService.DTOs
{
    public class CreateMeetingRequestDto
    {
        public string Title { get; set; }
        public int OrganizerUserId { get; set; }
    }
}
