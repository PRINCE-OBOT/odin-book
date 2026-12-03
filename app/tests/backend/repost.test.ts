import { createPost, getPost } from "../../lib/actions/post";
import { createRepost, undoRepost, getReposts } from "../../lib/actions/repost";
import { createUser } from "../../lib/auth/signup";
import { prisma } from "@/app/lib/prisma";
import { Repost } from "../../utils/type";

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

  it("Should increment repost count", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    // Action
    await createRepost(null, {
      postId,
      profileId: "user-id"
    });
    const res = await getPost(null, postId);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.post?._count?.reposts).toBe(1);
  });

  it.only("Should decrement repost count", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    const repostId = (
      (await createRepost(null, {
        postId,
        profileId: "user-id"
      })) as { repost: Repost }
    )?.repost?.id;

    // Action
    await undoRepost(null, {
      postId,
      profileId: "user-id"
    });
    const res = await getPost(null, postId);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.post?._count?.reposts).toBe(0);
  });

  it("Should reposts of user", async () => {
    // Arrange
    const formData = new FormData();
    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    const formDataTwo = new FormData();
    formDataTwo.set("caption", "Test caption two");
    formDataTwo.set("media", "");

    const postIdTwo = (
      (await createPost(null, formDataTwo)) as { post: { id: string } }
    ).post?.id as string;

    await createRepost(null, {
      postId,
      profileId: "user-id"
    });
    await createRepost(null, {
      postId: postIdTwo,
      profileId: "user-id"
    });

    // Action
    const res = await getReposts(null);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.reposts).toHaveLength(2);
  });
});
