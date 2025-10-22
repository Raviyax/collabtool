using Microsoft.AspNetCore.Mvc;
using MeetingService.Dtos
using MeetingService.Services
using MeetingService.Models;

namespace MeetingService.Controllers
{
    [ApiController]
    [Route("api/meetingservice/[controller]")]
    public class MeetingController : ControllerBase
    {
        private readonly IMeetingService _meetingService;

        public MeetingController(IMeetingService meetingService)
        {
            _meetingService = meetingService;
        }

        [HttpPost("create")]
        public async Task<IActionResult> CreateMeeting([FromBody] CreateMeetingRequestDto request)
        {
            var response = await _meetingService.CreateMeetingAsync(request);
            return Ok(response);
        }
    }
}
