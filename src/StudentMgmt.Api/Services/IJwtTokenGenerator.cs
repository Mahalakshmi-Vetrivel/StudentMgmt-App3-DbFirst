using StudentMgmt.Api.Models;

namespace StudentMgmt.Api.Services;

/// <summary>Creates signed JWT tokens for a logged-in user.</summary>
public interface IJwtTokenGenerator
{
    /// <param name="user">The user (its Id, Name and Email go into the token).</param>
    /// <param name="role">"Teacher" or "Student".</param>
    (string Token, DateTime ExpiresAt) GenerateToken(User user, string role);
}
