SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF OBJECT_ID(N'dbo.CirclePass', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.CirclePass (
    passKey NVARCHAR(160) COLLATE Latin1_General_100_BIN2 NOT NULL,
    circleCode NVARCHAR(12) COLLATE Latin1_General_100_BIN2 NOT NULL,
    originalPayload NVARCHAR(2500) COLLATE Latin1_General_100_BIN2 NOT NULL,
    ownerId NVARCHAR(40) COLLATE Latin1_General_100_BIN2 NULL,
    eventKey NVARCHAR(120) COLLATE Latin1_General_100_BIN2 NULL,
    eventDate NVARCHAR(16) COLLATE Latin1_General_100_BIN2 NULL,
    expiresAt DATETIME2(3) NOT NULL,
    _id CHAR(24) COLLATE Latin1_General_100_BIN2 NOT NULL,
    createdAt DATETIME2(3) NULL,
    updatedAt DATETIME2(3) NULL,
    __v FLOAT(53) NULL,
    _payload NVARCHAR(MAX) NOT NULL CHECK (ISJSON(_payload) = 1),
    _version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT PK_CirclePass PRIMARY KEY (_id),
    CONSTRAINT CK_CirclePass_Id CHECK (LEN(_id) = 24 AND _id NOT LIKE '%[^0-9a-f]%'),
    CONSTRAINT CK_CirclePass_Code CHECK (LEN(circleCode) = 12 AND circleCode NOT LIKE '%[^0-9a-f]%')
  );
  CREATE UNIQUE NONCLUSTERED INDEX IX_CirclePass_PassKey ON dbo.CirclePass (passKey ASC);
  CREATE UNIQUE NONCLUSTERED INDEX IX_CirclePass_CircleCode ON dbo.CirclePass (circleCode ASC);
  CREATE NONCLUSTERED INDEX IX_CirclePass_ExpiresAt ON dbo.CirclePass (expiresAt ASC);
END;
IF DATABASE_PRINCIPAL_ID(N'miu_runtime_v1') IS NOT NULL
  EXEC(N'GRANT SELECT, INSERT, UPDATE, DELETE ON OBJECT::dbo.CirclePass TO [miu_runtime_v1]');
COMMIT TRANSACTION;
