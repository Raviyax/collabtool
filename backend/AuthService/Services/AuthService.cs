using AuthService.Data;
using AuthService.DTOs;
using AuthService.Models;

namespace AuthService.Services
{
    public class AuthService
    {
        private readonly AuthDbContext _context;
        private readonly JwtService _jwtService;

        public AuthService(AuthDbContext context, JwtService jwtService)
        {
            _context = context;
            _jwtService = jwtService;
        }

        // Handles new user registration
        public async Task<AuthResponseDto?> RegisterAsync(RegisterRequestDto request)
        {
            if (_context.Users.Any(u => u.Email == request.Email))
                return null; // Email already registered

            var hashedPassword = BCrypt.Net.BCrypt.HashPassword(request.Password);
            var user = new User
            {
                Username = request.Username,
                Email = request.Email,
                PasswordHash = hashedPassword,
                Role = "User"
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var token = _jwtService.GenerateToken(user);
            return new AuthResponseDto
            {
                Token = token,
                ExpiresAt = DateTime.UtcNow.AddHours(1),
                Role = user.Role
            };
        }

        // Handles login verification
        public async Task<AuthResponseDto?> LoginAsync(LoginRequestDto request)
        {
            var user = _context.Users.FirstOrDefault(u => u.Email == request.Email);
            if (user == null) return null;

            if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
                return null;

            var token = _jwtService.GenerateToken(user);
            return new AuthResponseDto
            {
                Token = token,
                ExpiresAt = DateTime.UtcNow.AddHours(1),
                Role = user.Role
            };
        }
    }
}
