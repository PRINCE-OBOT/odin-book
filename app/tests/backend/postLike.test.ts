import { PostLike } from "@/prisma/generated/prisma/client";
import { createPost, getPost } from "../../lib/actions/post";
import { createPostLike, undoPostLike } from "../../lib/actions/postLike";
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
    const user = await createUser({
      id: "user-id",
      email: "john@example.com",
      username: "john123",
      name: "John",
      password: "123"
    });
  });

  it("Should increment post like count", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    // Action
    await createPostLike(null, { postId, profileId: "user-id" });
    const res = await getPost(null, postId);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.post?._count?.likes).toBe(1);
  });

  it("Should decrement post like count", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    const postLikeId = await createPostLike(null, {
      postId,
      profileId: "user-id"
    });

    // Action
    await undoPostLike(null, {
      postId,
      profileId: "user-id"
    });
    const res = await getPost(null, postId);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.post?._count?.likes).toBe(0);
  });
});
