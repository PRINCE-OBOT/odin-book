/*
  Warnings:

  - Added the required column `postId` to the `Bookmark` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Bookmark_authorId_idx";

-- AlterTable
ALTER TABLE "Bookmark" ADD COLUMN     "postId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Bookmark_authorId_createdAt_idx" ON "Bookmark"("authorId", "createdAt");

-- AddForeignKey
ALTER TABLE "Bookmark" ADD CONSTRAINT "Bookmark_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bookmark" ADD CONSTRAINT "Bookmark_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE;
