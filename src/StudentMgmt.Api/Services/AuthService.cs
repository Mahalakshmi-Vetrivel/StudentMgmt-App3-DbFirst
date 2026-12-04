using StudentMgmt.Api.DTOs;
using StudentMgmt.Api.Models;
using StudentMgmt.Api.Repositories;

namespace StudentMgmt.Api.Services;

/// <summary>
/// Registration + login rules:
///  - passwords are hashed with BCrypt before saving (never stored as plain text)
///  - login compares the typed password with the stored hash
///  - a successful login returns a JWT
/// </summary>
public class AuthService : IAuthService
{
    private readonly IUserRepository _users;
    private readonly IJwtTokenGenerator _tokenGenerator;

    public AuthService(IUserRepository users, IJwtTokenGenerator tokenGenerator)
    {
        _users = users;
        _tokenGenerator = tokenGenerator;
    }

    public async Task<UserResponse?> RegisterAsync(RegisterRequest request)
    {
        var email = NormalizeEmail(request.Email);

        if (await _users.EmailExistsAsync(email))
            return null; // controller answers 409 Conflict

        var user = new User
        {
            Name = request.Name.Trim(),
            Dob = DateOnly.FromDateTime(request.Dob!.Value), // SQL "date" -> DateOnly in the scaffolded model
            Email = email,
            // BCrypt adds a random "salt" and hashes many rounds -> slow to brute-force,
            // and two users with the same password get DIFFERENT hashes.
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password)
        };

        // Designation ("Teacher"/"Student", validated by the DTO) becomes the user's role.
        var id = await _users.CreateAsync(user, request.Designation);
        return new UserResponse(id, user.Name, user.Email, request.Designation);
    }

    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        var user = await _users.GetByEmailAsync(NormalizeEmail(request.Email));

        // Same answer for "no such email" and "wrong password", so an attacker
        // cannot discover which emails are registered.
        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null; // controller answers 401

        var role = user.Role.RoleName; // loaded by .Include(u => u.Role) in UserRepository
        var (token, expiresAt) = _tokenGenerator.GenerateToken(user, role);
        return new LoginResponse(token, expiresAt, user.Id, user.Name, user.Email, role);
    }

    // " Teacher@School.com " and "teacher@school.com" are treated as the same login.
    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();
}
