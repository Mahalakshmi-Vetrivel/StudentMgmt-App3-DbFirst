namespace StudentMgmt.Api.Models;

/// <summary>
/// Extra code for the SCAFFOLDED StudentAuditLog class.
/// The generated file (Models/StudentAuditLog.cs) is overwritten every time
/// Scaffold-DbContext runs, so we never edit it. Because the generated class is
/// "partial", C# joins this file and the generated file into ONE class.
/// </summary>
public partial class StudentAuditLog
{
    // Allowed values for the Action column. SQL Server enforces the same list
    // with the CHECK constraint CK_StudentAuditLog_Action.
    public const string ActionCreate = "CREATE";
    public const string ActionUpdate = "UPDATE";
    public const string ActionDelete = "DELETE";
}
