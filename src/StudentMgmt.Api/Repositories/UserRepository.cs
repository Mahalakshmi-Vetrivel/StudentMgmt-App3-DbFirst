using Microsoft.EntityFrameworkCore;
using StudentMgmt.Api.Data;
using StudentMgmt.Api.Models;

namespace StudentMgmt.Api.Repositories;

/// <summary>EF Core access to the Users table.</summary>
public class UserRepository : IUserRepository
{
    private readonly StudentMgmtDbContext _db;

    public UserRepository(StudentMgmtDbContext db)
    {
        _db = db;
    }

    public Task<User?> GetByEmailAsync(string email)
    {
        return _db.Users
            .Include(u => u.Role)                  // also load the Role (JOIN Roles) so user.Role.RoleName works
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == email);
    }

    public Task<bool> EmailExistsAsync(string email)
    {
        return _db.Users.AnyAsync(u => u.Email == email); // SQL: SELECT CASE WHEN EXISTS(...)
    }

    public async Task<int> CreateAsync(User user, string roleName)
    {
        // Turn the role name ("Teacher"/"Student") into its Id from the seeded Roles table.
        var role = await _db.Roles.FirstOrDefaultAsync(r => r.RoleName == roleName)
                   ?? throw new InvalidOperationException($"Role '{roleName}' does not exist. Run Database/StudentMgmt_DbFirst.sql.");

        user.RoleId = role.Id;
        _db.Users.Add(user);
        await _db.SaveChangesAsync();             // INSERT -> user.Id is filled in
        return user.Id;
    }
}
