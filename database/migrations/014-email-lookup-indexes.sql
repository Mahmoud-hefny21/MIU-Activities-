-- 014: Email-first lookup indexes for the student attendance views.
-- /api/reverse-attendance/my-events and /my-attendance read a student's own rows by email:
--   EventRegistration WHERE email = @email ORDER BY createdAt DESC
--   AttendanceRecord  WHERE email = @email ORDER BY attendedAt DESC
-- Existing indexes lead with clubId, so these lookups scan the table. Additive and idempotent;
-- no data or existing index changes. ONLINE = ON keeps both tables readable and writable while building where the engine supports it
-- (Azure SQL, Managed Instance, Enterprise/Developer); Standard/Express build the same index offline.
--
-- Rollback:
--   DROP INDEX IF EXISTS [IX_EventRegistration_email_createdAt] ON dbo.EventRegistration;
--   DROP INDEX IF EXISTS [IX_AttendanceRecord_email_attendedAt] ON dbo.AttendanceRecord;

DECLARE @with NVARCHAR(40) = CASE WHEN CAST(SERVERPROPERTY('EngineEdition') AS INT) IN (3, 5, 8) THEN N' WITH (ONLINE = ON)' ELSE N'' END;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.EventRegistration') AND name = N'IX_EventRegistration_email_createdAt')
  EXEC(N'CREATE NONCLUSTERED INDEX [IX_EventRegistration_email_createdAt] ON dbo.EventRegistration (email ASC, createdAt DESC)' + @with);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.AttendanceRecord') AND name = N'IX_AttendanceRecord_email_attendedAt')
  EXEC(N'CREATE NONCLUSTERED INDEX [IX_AttendanceRecord_email_attendedAt] ON dbo.AttendanceRecord (email ASC, attendedAt DESC)' + @with);
