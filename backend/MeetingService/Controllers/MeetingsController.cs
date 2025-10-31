// Controllers/MeetingsController.cs
using MeetingService.Dtos;
using MeetingService.Services;
using Microsoft.AspNetCore.Mvc;

namespace MeetingService.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MeetingsController : ControllerBase
    {
        private readonly IChimeMeetingService _chimeService;
        private readonly ILogger<MeetingsController> _logger;

        public MeetingsController(IChimeMeetingService chimeService, ILogger<MeetingsController> logger)
        {
            _chimeService = chimeService;
            _logger = logger;
        }

        [HttpPost("join")]
        public async Task<IActionResult> Join([FromBody] CreateMeetingRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                var joinInfo = await _chimeService.CreateOrJoinMeetingAsync(request);
                if (joinInfo == null)
                {
                    return NotFound();
                }
                return Ok(joinInfo);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An unexpected error occurred while trying to join meeting '{MeetingName}'.", request.MeetingName);
                return StatusCode(500, $"An error occurred: {ex.Message}");
            }
        }

        [HttpDelete("{meetingName}")]
        public async Task<IActionResult> End(string meetingName)
        {
            try
            {
                await _chimeService.EndMeetingAsync(meetingName);
                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An unexpected error occurred while trying to end meeting '{MeetingName}'.", meetingName);
                return StatusCode(500, $"An error occurred: {ex.Message}");
            }
        }
    }
}