namespace MeetingService.Dtos
{
    public class CreateMeetingRequestDto
    {
        public string Title { get; set; } = string.Empty;
        public string OrganizerId { get; set; } = string.Empty;
    }
}
