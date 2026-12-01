SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF OBJECT_ID(N'dbo.SavedContent', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.SavedContent (
    accountKey NVARCHAR(24) COLLATE Latin1_General_100_BIN2 NOT NULL,
    entryKey NVARCHAR(80) COLLATE Latin1_General_100_BIN2 NOT NULL,
    _id CHAR(24) COLLATE Latin1_General_100_BIN2 NOT NULL,
    createdAt DATETIME2(3) NULL,
    updatedAt DATETIME2(3) NULL,
    __v FLOAT(53) NULL,
    _payload NVARCHAR(MAX) NOT NULL CHECK (ISJSON(_payload) = 1),
    _version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT PK_SavedContent PRIMARY KEY (_id),
    CONSTRAINT CK_SavedContent_Id CHECK (LEN(_id) = 24 AND _id NOT LIKE '%[^0-9a-f]%')
  );
  CREATE INDEX IX_SavedContent_Account ON dbo.SavedContent (accountKey, createdAt DESC, _id DESC);
END;
IF DATABASE_PRINCIPAL_ID(N'miu_runtime_v1') IS NOT NULL
  EXEC(N'GRANT SELECT, INSERT, UPDATE, DELETE ON OBJECT::dbo.SavedContent TO [miu_runtime_v1]');
COMMIT TRANSACTION;
