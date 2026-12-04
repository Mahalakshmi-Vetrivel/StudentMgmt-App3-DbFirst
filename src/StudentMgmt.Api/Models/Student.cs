using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace StudentMgmt.Api.Models;

[Index("Email", Name = "UQ_Students_Email", IsUnique = true)]
public partial class Student
{
    [Key]
    public int Id { get; set; }

    [StringLength(100)]
    public string Name { get; set; } = null!;

    public DateOnly Dob { get; set; }

    [StringLength(255)]
    public string Email { get; set; } = null!;

    public int CreatedBy { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }

    [ForeignKey("CreatedBy")]
    [InverseProperty("Students")]
    public virtual User CreatedByNavigation { get; set; } = null!;
}
