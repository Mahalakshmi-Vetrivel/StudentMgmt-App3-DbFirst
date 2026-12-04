/* =====================================================================
   StudentMgmt_DbFirst.sql  –  App 3 (EF Core Database First) database

   DATABASE FIRST: this script is the source of truth for the schema.
   Run it in SSMS (connected to your SQL Server) BEFORE scaffolding.
   After any schema change here, re-run Scaffold-DbContext (see README).
   The script is safe to run again: it only creates what is missing.
   ===================================================================== */

-- 1. Create the database
IF DB_ID(N'StudentMgmt_DbFirst') IS NULL
    CREATE DATABASE StudentMgmt_DbFirst;
GO

USE StudentMgmt_DbFirst;
GO


-- 2. TABLES (3rd Normal Form)
--    Roles 1 ──< Users 1 ──< Students
--                Users 1 ──< StudentAuditLog

-- Roles: lookup table. Storing the role name once (here) instead of in
-- every user row avoids repeating data -> normalisation.
IF OBJECT_ID(N'dbo.Roles', N'U') IS NULL
CREATE TABLE dbo.Roles
(
    Id       INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Roles PRIMARY KEY,
    RoleName NVARCHAR(20)      NOT NULL CONSTRAINT UQ_Roles_RoleName UNIQUE
);
GO

-- Users: people who can log in (Teachers and Students).
IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
CREATE TABLE dbo.Users
(
    Id           INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Users PRIMARY KEY,
    Name         NVARCHAR(100)     NOT NULL,
    Dob          DATE              NOT NULL,
    Email        NVARCHAR(255)     NOT NULL CONSTRAINT UQ_Users_Email UNIQUE,
    PasswordHash NVARCHAR(255)     NOT NULL,          -- BCrypt hash, never the plain password
    RoleId       INT               NOT NULL CONSTRAINT FK_Users_Roles REFERENCES dbo.Roles(Id),
    CreatedAt    DATETIME2         NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT SYSDATETIME()
);
GO

-- Students: the records that Teachers manage (CRUD) and Students read.
IF OBJECT_ID(N'dbo.Students', N'U') IS NULL
CREATE TABLE dbo.Students
(
    Id        INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Students PRIMARY KEY,
    Name      NVARCHAR(100)     NOT NULL,
    Dob       DATE              NOT NULL,
    Email     NVARCHAR(255)     NOT NULL CONSTRAINT UQ_Students_Email UNIQUE,
    CreatedBy INT               NOT NULL CONSTRAINT FK_Students_Users REFERENCES dbo.Users(Id),
    CreatedAt DATETIME2         NOT NULL CONSTRAINT DF_Students_CreatedAt DEFAULT SYSDATETIME(),
    UpdatedAt DATETIME2         NULL
);
GO

-- StudentAuditLog: history of every Create / Update / Delete.
-- StudentId has NO foreign key on purpose: the history must stay
-- even after the student row itself has been deleted.
IF OBJECT_ID(N'dbo.StudentAuditLog', N'U') IS NULL
CREATE TABLE dbo.StudentAuditLog
(
    Id          INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_StudentAuditLog PRIMARY KEY,
    StudentId   INT               NOT NULL,
    Action      NVARCHAR(10)      NOT NULL
                CONSTRAINT CK_StudentAuditLog_Action CHECK (Action IN (N'CREATE', N'UPDATE', N'DELETE')),
    PerformedBy INT               NOT NULL CONSTRAINT FK_StudentAuditLog_Users REFERENCES dbo.Users(Id),
    PerformedAt DATETIME2         NOT NULL CONSTRAINT DF_StudentAuditLog_PerformedAt DEFAULT SYSDATETIME()
);
GO

-- 3. Seed the two roles (only the ones that are missing)
IF NOT EXISTS (SELECT 1 FROM dbo.Roles WHERE RoleName = N'Teacher')
    INSERT INTO dbo.Roles (RoleName) VALUES (N'Teacher');
IF NOT EXISTS (SELECT 1 FROM dbo.Roles WHERE RoleName = N'Student')
    INSERT INTO dbo.Roles (RoleName) VALUES (N'Student');
GO

PRINT 'StudentMgmt_DbFirst is ready.';
GO
