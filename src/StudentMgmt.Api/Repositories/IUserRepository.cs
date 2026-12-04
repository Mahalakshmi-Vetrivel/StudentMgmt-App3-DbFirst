using StudentMgmt.Api.Models;

namespace StudentMgmt.Api.Repositories;

/// <summary>Database work needed by registration and login.</summary>
public interface IUserRepository
{
    /// <summary>Finds a user (with its Role loaded) by email, or null if none exists.</summary>
    Task<User?> GetByEmailAsync(string email);

    /// <summary>True if a user with this email is already registered.</summary>
    Task<bool> EmailExistsAsync(string email);

    /// <summary>Saves the user with the role called roleName and returns the new Id.</summary>
    Task<int> CreateAsync(User user, string roleName);
}
