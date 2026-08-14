import { prisma } from "../lib/prisma.js";

beforeEach(async () => {
  // Clean tables before every test
  await prisma.$transaction([
    prisma.user.deleteMany(),
    prisma.post.deleteMany(),
    prisma.repost.deleteMany(),
    prisma.postLike.deleteMany(),
    prisma.comment.deleteMany(),
    prisma.commentLike.deleteMany(),
    prisma.bookmark.deleteMany(),
    prisma.follow.deleteMany()
  ]);
});

afterAll(async () => {
  // Close Prisma connection so Jest exits cleanly
  await prisma.$disconnect();
});
      