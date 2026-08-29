import {
  createPost,
  deletePost,
  getForYouPosts,
  getPost,
  getPosts,
  updatePost
} from "../lib/actions/post";
import { createUser } from "../lib/auth/signup";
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
    expect(res?.post?.caption).toBe("Test caption");
  });

  it("Get user posts", async () => {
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
    const res = await getPosts(null);

    // Assert
    expect(res.success).toBeTruthy();
    expect(res.posts).toHaveLength(2);
  });

  it("Get for you posts", async () => {
    // Arrange
    const formData = new FormData();
    const formDataTwo = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    formDataTwo.set("caption", "Test caption two");
    formDataTwo.set("media", "");

    const fn = await import("../lib/actions/post");
    await fn.createPost(null, formData);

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

    // Resetting the modules ensure that auth in `fn2.createPost` doesn't resolve to the old auth.session.id (user-id) value
    // Hence it use (user-id-two), the new mock resolve value
    vi.resetModules();

    const fn2 = await import("../lib/actions/post");
    await fn2.createPost(null, formDataTwo);

    // Action
    const res = await getForYouPosts(null);

    // Assert
    expect(res?.success).toBeTruthy();

    const [post1, post2] = res.posts as { authorId: string }[];

    expect(post1.authorId).toBe("user-id");
    expect(post2.authorId).toBe("user-id-two");
  });
});
