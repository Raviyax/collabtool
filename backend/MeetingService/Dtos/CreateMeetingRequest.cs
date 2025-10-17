namespace MeetingService.Dtos
{
    public class CreateMeetingRequest
    {
        public string Title { get; set; } = string.Empty;
        public string CreatedBy { get; set; } = string.Empty;
    }
}
