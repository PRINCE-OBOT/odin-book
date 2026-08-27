-- CreateTable
CREATE TABLE "UnseenNotification" (
    "id" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "userId" TEXT NOT NULL,

    CONSTRAINT "UnseenNotification_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "UnseenNotification" ADD CONSTRAINT "UnseenNotification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
