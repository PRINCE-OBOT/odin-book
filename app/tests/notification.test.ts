import { prisma } from "../lib/prisma";

vi.mock("@/auth", () => ({
  auth: vi.fn().mockResolvedValue({
    user: {
      id: "user-id",
      email: "john@example.com"
    }
  })
}));

vi.mock("@/app/lib/cloudinary", () => ({
  uploadToCloudinary: vi.fn().mockResolvedValue({
    secure_url: "http://foo.png"
  })
}));

vi.mock("next/cache", () => ({
  updateTag: vi.fn(),
  cacheTag: vi.fn()
}));

describe("Comment", () => {
  beforeEach(async () => {
    await prisma.user.create({
      data: {
        id: "user-id",
        email: "john@example.com"
      }
    });
  });

  it.only("Should increment comment count on post and comment postId must be associated with the post id, after creating comment", async () => {
    // Arrange
    const formData = new FormData();
    formData.set("caption", "Test caption");
    formData.set("media", "");

    const fn = await import("../lib/actions/post");
    const fn2 = await import("../lib/actions/notification");
    await fn.createPost(null, formData);

    const postId = (
      (await fn.createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    vi.doMock("@/auth", () => ({
      auth: vi.fn().mockResolvedValue({
        user: {
          id: "user-id-two",
          email: "grace@example.com"
        }
      })
    }));

    await prisma.user.create({
      data: {
        id: "user-id-two",
        email: "grace@example.com"
      }
    });

    vi.resetModules();
    const fn3 = await import("../lib/actions/comment");
    const fn4 = await import("../lib/actions/postLike");
    const fn5 = await import("../lib/actions/follow");

    const formDataComment = new FormData();
    formDataComment.set("content", "Test comment");

    await fn3.createComment(
      null,
      { postId, to_id: "user-id" },
      formDataComment
    );
    await fn4.createPostLike(null, { postId, to_id: "user-id" });
    await fn5.createFollow(null, { followingId: "user-id" });

    // Action
    const userIdNotifications = (
      (await fn2.getNotifications(null)) as { notifications: {}[] }
    ).notifications;

    // Assert
    expect(userIdNotifications).toHaveLength(3);
  });
});
