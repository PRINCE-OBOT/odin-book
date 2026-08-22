/*
  Warnings:

  - You are about to drop the column `commentCount` on the `Post` table. All the data in the column will be lost.
  - You are about to drop the column `likeCount` on the `Post` table. All the data in the column will be lost.
  - You are about to drop the column `repostCount` on the `Post` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Post" DROP COLUMN "commentCount",
DROP COLUMN "likeCount",
DROP COLUMN "repostCount";
