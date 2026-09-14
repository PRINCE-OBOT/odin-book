/*
  Warnings:

  - You are about to drop the column `rowId` on the `Notification` table. All the data in the column will be lost.
  - You are about to drop the column `table` on the `Notification` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Notification" DROP COLUMN "rowId",
DROP COLUMN "table",
ADD COLUMN     "commentId" TEXT,
ADD COLUMN     "postId" TEXT;

-- DropEnum
DROP TYPE "NotificationTable";

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_commentId_fkey" FOREIGN KEY ("commentId") REFERENCES "Comment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
