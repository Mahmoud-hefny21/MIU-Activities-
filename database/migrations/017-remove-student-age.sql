-- Remove the legacy age field from student accounts, applications, and club rosters.
-- Apply only after the age-free application is deployed and a verified backup exists.
SET XACT_ABORT ON;
BEGIN TRANSACTION;

UPDATE dbo.StudentAccount
SET _payload = JSON_MODIFY(_payload, '$.age', NULL), _version = _version + 1
WHERE EXISTS (SELECT 1 FROM OPENJSON(_payload) WHERE [key] = N'age');

UPDATE dbo.Application
SET _payload = JSON_MODIFY(_payload, '$.age', NULL), _version = _version + 1
WHERE EXISTS (SELECT 1 FROM OPENJSON(_payload) WHERE [key] = N'age');

UPDATE club
SET _payload = JSON_MODIFY(club._payload, '$.memberRoster', JSON_QUERY(roster.cleaned)), _version = club._version + 1
FROM dbo.Club AS club
CROSS APPLY (
  SELECT CONCAT(N'[', STRING_AGG(CONVERT(nvarchar(max), CASE member.[type]
    WHEN 0 THEN N'null'
    WHEN 1 THEN CONCAT(N'"', STRING_ESCAPE(member.[value], 'json'), N'"')
    WHEN 5 THEN JSON_MODIFY(member.[value], '$.age', NULL)
    ELSE member.[value]
  END), N',') WITHIN GROUP (ORDER BY TRY_CONVERT(int, member.[key])), N']') AS cleaned
  FROM OPENJSON(club._payload, '$.memberRoster') AS member
) AS roster
WHERE EXISTS (
  SELECT 1 FROM OPENJSON(club._payload, '$.memberRoster') AS member
  CROSS APPLY OPENJSON(CASE WHEN member.[type] = 5 THEN member.[value] ELSE N'{}' END) AS field
  WHERE field.[key] = N'age'
);

IF COL_LENGTH(N'dbo.StudentAccount', N'age') IS NOT NULL
  ALTER TABLE dbo.StudentAccount DROP COLUMN age;
IF COL_LENGTH(N'dbo.Application', N'age') IS NOT NULL
  ALTER TABLE dbo.Application DROP COLUMN age;

COMMIT TRANSACTION;
