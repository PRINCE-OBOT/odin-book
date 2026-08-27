import {
  getUnseenNotificationCount,
  resetUnseenNotificationCount
} from "../lib/actions/unseenNotification";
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

  it.only("Should return comment, post like and follow notification for `user-id`, and comment like for `user-id-two`", async () => {
    // Arrange
    const formData = new FormData();
    formData.set("caption", "Test caption");
    formData.set("media", "");

    const fn = await import("../lib/actions/post");
    const fn2 = await import("../lib/actions/notification");
    const fn6 = await import("../lib/actions/commentLike");
    const fn8 = await import("../lib/actions/unseenNotification");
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
    const fn7 = await import("../lib/actions/notification");

    const formDataComment = new FormData();
    formDataComment.set("content", "Test comment");

    const commentId = (
      (await fn3.createComment(
        null,
        { postId, to_id: "user-id" },
        formDataComment
      )) as {
        comment: { id: string };
      }
    )?.comment?.id;
    await fn4.createPostLike(null, { postId, to_id: "user-id" });
    await fn5.createFollow(null, { followingId: "user-id" });

    await fn6.createCommentLike(null, {
      commentId,
      postId,
      to_id: "user-id-two"
    });

    // Action
    const userIdNotifications = (
      (await fn2.getNotifications(null)) as { notifications: {}[] }
    ).notifications;
    const userIdTwoNotifications = (
      (await fn7.getNotifications(null)) as { notifications: {}[] }
    ).notifications;

    const unseenNotification1 = (
      (await fn8.getUnseenNotificationCount()) as {
        unseenNotification: { count: number };
      }
    ).unseenNotification;

    await fn8.resetUnseenNotificationCount();

    const unseenNotification2 = (
      (await fn8.getUnseenNotificationCount()) as {
        unseenNotification: { count: number };
      }
    ).unseenNotification;

    // Assert
    expect(unseenNotification1.count).toBe(3);
    expect(unseenNotification2.count).toBe(0);
    expect(userIdNotifications).toHaveLength(3);
    expect(userIdTwoNotifications).toHaveLength(1);
  });
});
