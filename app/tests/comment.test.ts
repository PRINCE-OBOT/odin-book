import {
  createComment,
  deleteComment,
  getComments
} from "../lib/actions/comment";
import { createPost } from "../lib/actions/post";
import { prisma } from "../lib/prisma";
import { Comment, Post } from "../utils/type";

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

    // Action
    const res = await createComment(null, postId, formDataComment);

    // Assert
    expect((res as { success: boolean }).success).toBeTruthy();
    expect((res as { comment: Comment })?.comment?.postId).toBe(postId);
    expect((res as { post: Post })?.post?.commentCount).toBe(1);
  });

  it("Should decrement comment count on post after deleting comment", async () => {
    // Arrange
    const formData = new FormData();
    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    const formDataComment = new FormData();
    formDataComment.set("content", "Test comment");

    const commentRes = await createComment(null, postId, formDataComment);
    const commentId = (commentRes as { comment: Comment }).comment.id;
    
    // Action
    const res = await deleteComment(null, commentId, postId);
    
    // Assert
    expect(res.success).toBeTruthy();
    expect(res.post?.commentCount).toBe(0);
  });
});
