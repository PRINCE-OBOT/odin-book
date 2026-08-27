/*
  Warnings:

  - You are about to drop the `UnseenNotification` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "UnseenNotification" DROP CONSTRAINT "UnseenNotification_userId_fkey";

-- DropTable
DROP TABLE "UnseenNotification";

-- CreateTable
CREATE TABLE "UnseenNotificationCount" (
    "id" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "userId" TEXT NOT NULL,

    CONSTRAINT "UnseenNotificationCount_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UnseenNotificationCount_userId_key" ON "UnseenNotificationCount"("userId");

-- AddForeignKey
ALTER TABLE "UnseenNotificationCount" ADD CONSTRAINT "UnseenNotificationCount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
