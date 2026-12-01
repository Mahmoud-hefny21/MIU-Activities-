-- 014: Email-first lookup indexes for the student attendance views.
-- /api/reverse-attendance/my-events and /my-attendance read a student's own rows by email:
--   EventRegistration WHERE email = @email ORDER BY createdAt DESC
--   AttendanceRecord  WHERE email = @email ORDER BY attendedAt DESC
-- Existing indexes lead with clubId, so these lookups scan the table. Additive and idempotent;
-- no data or existing index changes. ONLINE = ON keeps both tables readable and writable while building.
--
-- Rollback:
--   DROP INDEX IF EXISTS [IX_EventRegistration_email_createdAt] ON dbo.EventRegistration;
--   DROP INDEX IF EXISTS [IX_AttendanceRecord_email_attendedAt] ON dbo.AttendanceRecord;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.EventRegistration') AND name = N'IX_EventRegistration_email_createdAt')
  CREATE NONCLUSTERED INDEX [IX_EventRegistration_email_createdAt]
    ON dbo.EventRegistration (email ASC, createdAt DESC) WITH (ONLINE = ON);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.AttendanceRecord') AND name = N'IX_AttendanceRecord_email_attendedAt')
  CREATE NONCLUSTERED INDEX [IX_AttendanceRecord_email_attendedAt]
    ON dbo.AttendanceRecord (email ASC, attendedAt DESC) WITH (ONLINE = ON);
