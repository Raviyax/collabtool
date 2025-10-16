using Microsoft.AspNetCore.Mvc;
using AuthService.DTOs;
using AuthService.Services;
using Microsoft.AspNetCore.Authorization;
using AuthService.Data; // For AuthDbContext
using System.Linq;

namespace AuthService.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AuthService.Services.AuthService _authService;
        private readonly AuthDbContext _context;

        public AuthController(AuthService.Services.AuthService authService, AuthDbContext context)
        {
            _authService = authService;
            _context = context;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequestDto request)
        {
            var result = await _authService.RegisterAsync(request);
            if (result == null)
                return BadRequest(new { message = "User already exists." });

            return Ok(result);
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
        {
            var result = await _authService.LoginAsync(request);
            if (result == null)
                return Unauthorized(new { message = "Invalid email or password." });

            return Ok(result);
        }

        [HttpGet("me")]
        [Authorize] // accessible with valid JWT
        public IActionResult GetCurrentUser()
        {
            var username = User.Identity?.Name;
            if (string.IsNullOrEmpty(username))
                return Unauthorized(new { message = "Invalid token." });

            var user = _context.Users.FirstOrDefault(u => u.Username == username);
            if (user == null)
                return NotFound(new { message = "User not found." });

            return Ok(new
            {
                username = user.Username,
                fullName = user.FullName,
                email = user.Email,
                bio = user.Bio,
                department = user.Department,
                joinedAt = user.JoinedAt,
                role = user.Role.ToString()
            });
        }
    }
}
