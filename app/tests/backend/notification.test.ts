import { createUser } from "../../lib/auth/signup";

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
  cacheTag: vi.fn(),
  revalidateTag: vi.fn(),
  unstable_noStore: vi.fn()
}));

interface PostProps {
  post: {
    id: string;
  };
}

interface notifications {
  notifications: {}[];
}

export interface unseenNotificationCountProps {
  unseenNotificationCount: { count: number };
}

interface CommentProps {
  comment: { id: string };
}

describe("Comment", () => {
  beforeEach(async () => {
    await createUser({
      id: "user-id",
      email: "john@example.com",
      username: "john123",
      name: "John",
      password: "123"
    });
  });

  it(`
    Should return comment, post like and follow notification for "user-id" 
    resolving to an unseen notification count of 3 for "user-id", 
    when reset, unseen notification count should be 0, 
    and return a comment like notification for "user-id-two"
    `, async () => {
    // Arrange
    const formData = new FormData();
    formData.set("caption", "Test caption");
    formData.set("media", "");

    // fn, fm are just namespace for separating modules been exported between logged in `user-id` and `user-id-two` respectively.

    // All fn import resolve to `user-id` via session.user.id
    const fn = await import("../../lib/actions/post");
    const fn2 = await import("../../lib/actions/notification");
    const fn3 = await import("../../lib/actions/commentLike");
    const fn4 = await import("../../lib/actions/unseenNotificationCount");

    await fn.createPost(null, formData);

    const postId = ((await fn.createPost(null, formData)) as PostProps).post
      ?.id as string;

    vi.doMock("@/auth", () => ({
      auth: vi.fn().mockResolvedValue({
        user: {
          id: "user-id-two",
          email: "grace@example.com"
        }
      })
    }));

    await createUser({
      id: "user-id-two",
      email: "grace@example.com",
      username: "grace123",
      name: "grace",
      password: "123"
    });

    vi.resetModules();
    // All fm import resolve to `user-id-two` via session.user.id
    const fm = await import("../../lib/actions/comment");
    const fm2 = await import("../../lib/actions/postLike");
    const fm3 = await import("../../lib/actions/follow");
    const fm4 = await import("../../lib/actions/notification");

    const formDataComment = new FormData();
    formDataComment.set("content", "Test comment");

    const commentId = (
      (await fm.createComment(
        { postId, profileId: "user-id" },
        null,
        formDataComment
      )) as CommentProps
    )?.comment?.id;
    await fm2.createPostLike(null, { postId, profileId: "user-id" });
    await fm3.createFollow(null, { followerId: "user-id" });
    await fn3.createCommentLike(null, {
      postId,
      commentId,
      to_id: "user-id-two"
    });

    // Action
    const userIdNotifications = (
      (await fn2.getNotifications(null)) as notifications
    ).notifications;
    const userIdTwoNotifications = (
      (await fm4.getNotifications(null)) as notifications
    ).notifications;

    const unseenNotification1 = (
      (await fn4.getUnseenNotificationCount()) as unseenNotificationCountProps
    ).unseenNotificationCount;

    await fn4.resetUnseenNotificationCount();

    const unseenNotification2 = (
      (await fn4.getUnseenNotificationCount()) as unseenNotificationCountProps
    ).unseenNotificationCount;

    // Assert
    expect(unseenNotification1.count).toBe(3);
    expect(unseenNotification2.count).toBe(0);
    expect(userIdNotifications).toHaveLength(3);
    expect(userIdTwoNotifications).toHaveLength(1);
  });
});
