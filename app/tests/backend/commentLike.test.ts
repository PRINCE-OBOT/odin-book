import { createPost } from "../../lib/actions/post";
import { createComment, getComment } from "../../lib/actions/comment";
import {
  createCommentLike,
  undoCommentLike
} from "../../lib/actions/commentLike";
import { getNotifications } from "../../lib/actions/notification";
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

describe("Post", () => {
  beforeEach(async () => {
    await createUser({
      id: "user-id",
      email: "john@example.com",
      username: "john123",
      name: "John",
      password: "123"
    });
  });

  it("Should increment comment like count", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    const formDataComment = new FormData();
    formDataComment.set("content", "Test comment");
    formDataComment.set("contentMedia", "");

    const commentId = (
      (await createComment(
        { postId, profileId: "user-id" },
        null,
        formDataComment
      )) as {
        comment: { id: string };
      }
    ).comment.id;

    // Action
    await createCommentLike(null, { commentId, to_id: "user-id", postId });
    const res = await getComment(null, commentId);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.comment?._count?.likes).toBe(1);
  });

  it("Should decrement comment like count", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    const formDataComment = new FormData();
    formDataComment.set("content", "Test comment");

    const commentId = (
      (await createComment(
        { postId, profileId: "user-id" },
        null,
        formDataComment
      )) as {
        comment: { id: string };
      }
    ).comment.id;

    // Action
    await createCommentLike(null, { commentId, to_id: "user-id", postId });

    await undoCommentLike(null, { commentId, postId });
    const res = await getComment(null, commentId);
    const notifications = (
      (await getNotifications(null)) as { notifications: {}[] }
    ).notifications;

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.comment?._count?.likes).toBe(0);
    expect(notifications).toHaveLength(0);
  });
});
