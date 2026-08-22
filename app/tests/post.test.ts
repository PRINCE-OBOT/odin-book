import {
  createPost,
  deletePost,
  getPost,
  getPosts,
  updatePost
} from "../lib/actions/post";
import { prisma } from "../lib/prisma";
import type { Post } from "@/app/utils/type";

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

describe.skip("Post", () => {
  beforeEach(async () => {
    await prisma.user.create({
      data: {
        id: "user-id",
        email: "john@example.com"
      }
    });
  });

  it("Should update a post after creation", async () => {
    // Arrange
    const formData = new FormData();
    const fiveMB = 5 * 1024 * 1024;
    formData.set("caption", "Test caption");
    formData.set(
      "media",
      new File([new Uint8Array(fiveMB)], "test.png", { type: "image/png" })
    );
    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    formData.set("caption", "Test caption updated");

    // Action
    const res = await updatePost(null, postId, formData);

    // Assert
    expect(res).toEqual({
      success: true,
      post: expect.objectContaining({
        caption: "Test caption updated",
        mediaUrl: "http://foo.png",
        mediaType: "image/png"
      })
    });
  });

  it("Should delete a post after creation", async () => {
    // Arrange
    const formData = new FormData();
    const fiveMB = 5 * 1024 * 1024;

    formData.set("caption", "Test caption");
    formData.set(
      "media",
      new File([new Uint8Array(fiveMB)], "test.png", { type: "image/png" })
    );
    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    // Action
    const res = await deletePost(null, postId);

    // Assert
    expect(res.success).toBeTruthy();
  });

  it("Get post with post id", async () => {
    //  Arrange
    const formData = new FormData();
    const fiveMB = 5 * 1024 * 1024;

    formData.set("caption", "Test caption");
    formData.set(
      "media",
      new File([new Uint8Array(fiveMB)], "test.png", { type: "image/png" })
    );
    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    // Action
    const res = await getPost(null, postId);

    // Assert
    expect(res.success).toBeTruthy();
    expect((res.post as Post).caption).toBe("Test caption");
  });

  it("Get posts", async () => {
    //  Arrange
    const formData = new FormData();
    const formDataTwo = new FormData();

    const fiveMB = 5 * 1024 * 1024;

    formData.set("caption", "Test caption");
    formData.set(
      "media",
      new File([new Uint8Array(fiveMB)], "test.png", { type: "image/png" })
    );

    formDataTwo.set("caption", "Test caption two");
    formDataTwo.set(
      "media",
      new File([new Uint8Array(fiveMB)], "test_two.png", { type: "image/png" })
    );

    await createPost(null, formData);
    await createPost(null, formDataTwo);

    // Action
    const res = await getPosts(null);

    // Assert
    expect(res.success).toBeTruthy();
    expect(res.posts).toHaveLength(2);
  });
});
