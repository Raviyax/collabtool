using System.Threading.Tasks;
using MeetingService.DTOs;

namespace MeetingService.Services
{
    public interface IMeetingService
    {
        Task<MeetingResponseDto> CreateMeetingAsync(CreateMeetingRequestDto request);
    }
}
