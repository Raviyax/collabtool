using MeetingService.Models;
using MeetingService.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MeetingService.Services
{
    public interface IMeetingService
    {
        Task<Meeting> CreateMeetingAsync(CreateMeetingRequest request);

    }
}

