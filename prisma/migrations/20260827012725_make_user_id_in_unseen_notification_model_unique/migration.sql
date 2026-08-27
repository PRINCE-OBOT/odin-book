/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `UnseenNotification` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "UnseenNotification_userId_key" ON "UnseenNotification"("userId");
