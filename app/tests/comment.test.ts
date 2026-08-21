import {
  createComment,
  deleteComment,
  getComments
} from "../lib/actions/comment";
import { createPost } from "../lib/actions/post";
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

  it("Should get comments associated with post", async () => {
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
    await createComment(null, postId, formDataComment);

    // Assert
    const res = await getComments(null, postId);
    expect(res.success).toBeTruthy();
    expect(res.comments).toHaveLength(1);
  });

  it("Deleted comments associated with posts does not include in post comments", async () => {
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
    const commentId = (commentRes as { comment: { id: string } }).comment.id;

    // Action
    await deleteComment(null, commentId, postId);

    // Assert
    const res = await getComments(null, postId);
    expect(res.success).toBeTruthy();
    expect(res.comments).toHaveLength(0);
  });
});
