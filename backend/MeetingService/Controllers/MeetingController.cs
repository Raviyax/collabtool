using Microsoft.AspNetCore.Mvc;
using MeetingService.Models;
using MeetingService.Services;
using MeetingService.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MeetingService.Controllers
{
    [ApiController]
    [Route("api/meetingservice/[controller]")]
    public class MeetingsController : ControllerBase
    {
        private readonly IMeetingService _meetingService;

        public MeetingsController(IMeetingService meetingService)
        {
            _meetingService = meetingService;
        }

        [HttpPost]
        public async Task<ActionResult<Meeting>> CreateMeeting(CreateMeetingRequest request)
        {
            var meeting = await _meetingService.CreateMeetingAsync(request);
            return CreatedAtAction(nameof(GetMeeting), new { id = meeting.MeetingId }, meeting);
        }

    }
}

