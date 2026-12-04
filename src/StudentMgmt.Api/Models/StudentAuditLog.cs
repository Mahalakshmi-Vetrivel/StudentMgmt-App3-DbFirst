using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace StudentMgmt.Api.Models;

[Table("StudentAuditLog")]
public partial class StudentAuditLog
{
    [Key]
    public int Id { get; set; }

    public int StudentId { get; set; }

    [StringLength(10)]
    public string Action { get; set; } = null!;

    public int PerformedBy { get; set; }

    public DateTime PerformedAt { get; set; }

    [ForeignKey("PerformedBy")]
    [InverseProperty("StudentAuditLogs")]
    public virtual User PerformedByNavigation { get; set; } = null!;
}
