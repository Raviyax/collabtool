namespace AuthService.DTOs
{
    // Lightweight view of a user profile for frontend or other services
    public class UserResponseDto
    {
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
    }
}
