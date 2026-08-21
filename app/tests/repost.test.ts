import { createPost, deletePost, getPost, getPosts } from "../lib/actions/post";
import { createRepost, getRepost, getReposts } from "../lib/actions/repost";
import { prisma } from "../lib/prisma";

interface Res {
  success: boolean;
  reposts?: Repost[];
}

interface Repost {
  id: string;
  post: {
    caption: string;
  };
}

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

describe("Post", () => {
  beforeEach(async () => {
    await prisma.user.create({
      data: {
        id: "user-id",
        email: "john@example.com"
      }
    });
  });

  it("Get the reposted post", async () => {
    // Arrange
    const formData = new FormData();
    const fiveMB = 5 * 1024 * 1024;
    formData.set("caption", "Test caption");
    formData.set("media", "");
    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;
    const repostId = ((await createRepost(null, postId)) as { repost: Repost })
      ?.repost?.id;

    // Action
    const res = await getRepost(null, repostId);

    // Assert
    expect((res as Res).success).toBeTruthy();
    expect((res as { repost: Repost }).repost?.post?.caption).toBe(
      "Test caption"
    );
  });

  it.only("Should get reposts of author", async () => {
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

    ((await createRepost(null, postId)) as { repost: Repost })?.repost?.id;
    ((await createRepost(null, postIdTwo)) as { repost: Repost })?.repost?.id;

    // Action
    const res = await getReposts(null);

    // Assert
    expect((res as Res).success).toBeTruthy();
    expect((res as Res).reposts).toHaveLength(2);
  });
});
