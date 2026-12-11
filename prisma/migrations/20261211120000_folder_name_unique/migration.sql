-- prisma/migrations/20261211120000_folder_name_unique/migration.sql

-- Root folders: unique per user, ignoring case (NULL parents are "distinct" to Postgres)
CREATE UNIQUE INDEX "Folder_userId_lower_name_root_key"
  ON "Folder" ("userId", lower("name"))
  WHERE "parentId" IS NULL;

-- Nested folders: unique per parent, ignoring case
CREATE UNIQUE INDEX "Folder_userId_parentId_lower_name_key"
  ON "Folder" ("userId", "parentId", lower("name"))
  WHERE "parentId" IS NOT NULL;