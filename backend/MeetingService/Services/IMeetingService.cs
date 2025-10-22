using MeetingService.Dtos

namespace MeetingService.Services
{
    public interface IMeetingService
    {
        Task<MeetingResponseDto> CreateMeetingAsync(CreateMeetingRequestDto request);

    }
}
