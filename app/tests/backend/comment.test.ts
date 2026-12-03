import {
  createComment,
  deleteComment,
  getComment
} from "../../lib/actions/comment";
import { createPost, getPost } from "../../lib/actions/post";
import { createUser } from "../../lib/auth/signup";
import { prisma } from "@/app/lib/prisma";
import { Comment, Post } from "../../utils/type";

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

  it("Should increment comment count on post and comment postId must be associated with the post id, after creating comment", async () => {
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

    // Action
    const commentId = (
      (await createComment(
        { postId, profileId: "user-id" },
        null,
        formDataComment
      )) as { comment: { id: string } }
    ).comment.id;
    const res = await getPost(null, postId);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.post?._count?.comments).toBe(1);
    expect(res?.post?._count?.comments)?.toBe(1);
  });

  it.only("Should decrement comment count on post after deleting comment", async () => {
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
        comment: Omit<Comment, 'author' | '_count'>;
      }
    )?.comment?.id;

    // Action
    await deleteComment(null, { commentId, postId, profileId: "" });
    const res = await getPost(null, postId);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.post?._count?.comments).toBe(0);
  });
});
