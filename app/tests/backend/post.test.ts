import {
  createPost,
  deletePost,
  getForYouPosts,
  getPost,
  getPosts,
  updatePost
} from "../../lib/actions/post";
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

describe("User Post", () => {
  beforeEach(async () => {
    await createUser({
      id: "user-id",
      email: "john@example.com",
      username: "john123",
      name: "John",
      password: "123"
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
    await updatePost(null, postId, formData);
    const res = await getPost(null, postId);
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
    expect(res?.post?.caption).toBe("Test caption");
  });

  it("Get for you posts", async () => {
    //  Arrange
    const formData = new FormData();
    const formDataTwo = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    formDataTwo.set("caption", "Test caption two");
    formDataTwo.set("media", "");

    await createPost(null, formData);
    await createPost(null, formDataTwo);

    // Action
    const res = await getPosts(null, { postCursor: "", profileId: "user-id" });

    // Assert
    expect(res.success).toBeTruthy();
    expect(res?.postsObj?.posts).toHaveLength(2);
  });
});
