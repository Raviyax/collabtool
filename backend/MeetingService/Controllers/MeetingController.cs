using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using MeetingService.Services;
using MeetingService.DTOs;

namespace MeetingService.Controllers
{
    [ApiController]
    [Route("api/meetings")]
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
