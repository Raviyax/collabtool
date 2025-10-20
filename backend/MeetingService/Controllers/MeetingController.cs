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
        public async Task<ActionResult<MeetingResponseDto>> CreateMeeting([FromBody] CreateMeetingRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                var meeting = await _meetingService.CreateMeetingAsync(request);
                var response = new MeetingResponseDto
                {
                    MeetingId = meeting.MeetingId,
                    Title = meeting.Title,
                    CreatedBy = meeting.CreatedBy,
                    Attendees = meeting.Attendees,
                    ChimeMeetingId = meeting.ChimeMeetingId
                };
                return CreatedAtAction(nameof(GetMeeting), new { id = meeting.MeetingId }, response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        // Other methods left unimplemented 

        [HttpGet("{id}")]
        public async Task<ActionResult<MeetingResponseDto>> GetMeeting(string id)
        {
           
        }

        [HttpGet]
        public async Task<ActionResult<List<MeetingResponseDto>>> GetAllMeetings()
        {
           
        }

        [HttpPost("{id}/attendees")]
        public async Task<ActionResult<AttendeeResponseDto>> AddAttendee(string id, [FromBody] AddAttendeeRequest request)
        {
            
        }
    }
}
