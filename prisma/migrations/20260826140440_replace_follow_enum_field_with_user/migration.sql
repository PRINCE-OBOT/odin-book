/*
  Warnings:

  - The values [FOLLOW] on the enum `NotificationTable` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "NotificationTable_new" AS ENUM ('POST', 'COMMENT', 'USER');
ALTER TABLE "Notification" ALTER COLUMN "table" TYPE "NotificationTable_new" USING ("table"::text::"NotificationTable_new");
ALTER TYPE "NotificationTable" RENAME TO "NotificationTable_old";
ALTER TYPE "NotificationTable_new" RENAME TO "NotificationTable";
DROP TYPE "public"."NotificationTable_old";
COMMIT;
