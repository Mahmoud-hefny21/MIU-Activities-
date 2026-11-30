-- Feed likes and comments for an existing SQL Server or Azure SQL target.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF OBJECT_ID(N'dbo.FeedInteraction', N'U') IS NULL
BEGIN
  CREATE TABLE [dbo].[FeedInteraction] (
    [entryKey] NVARCHAR(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [accountKey] NVARCHAR(24) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [kind] NVARCHAR(254) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [displayName] NVARCHAR(80) COLLATE Latin1_General_100_BIN2 NULL,
    [body] NVARCHAR(1000) COLLATE Latin1_General_100_BIN2 NULL,
    [_id] CHAR(24) COLLATE Latin1_General_100_BIN2 NOT NULL,
    [createdAt] DATETIME2(3) NULL,
    [updatedAt] DATETIME2(3) NULL,
    [__v] FLOAT(53) NULL,
    [_payload] NVARCHAR(MAX) NOT NULL CHECK (ISJSON([_payload]) = 1),
    [_version] BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT [PK_FeedInteraction] PRIMARY KEY ([_id]),
    CHECK ([kind] IS NULL OR [kind] IN (N'like', N'comment')),
    CHECK ([_id] IS NULL OR (LEN([_id]) = 24 AND [_id] NOT LIKE '%[^0-9a-f]%'))
  );
  CREATE NONCLUSTERED INDEX [IX_FeedInteraction_0_3331af] ON [dbo].[FeedInteraction] ([entryKey] ASC, [kind] ASC, [createdAt] DESC, [_id] DESC);
  CREATE NONCLUSTERED INDEX [IX_FeedInteraction_1_fd657d] ON [dbo].[FeedInteraction] ([accountKey] ASC, [kind] ASC, [entryKey] ASC);
END;
IF DATABASE_PRINCIPAL_ID(N'miu_runtime_v1') IS NOT NULL
  EXEC(N'GRANT SELECT, INSERT, UPDATE, DELETE ON OBJECT::[dbo].[FeedInteraction] TO [miu_runtime_v1]');
COMMIT TRANSACTION;
