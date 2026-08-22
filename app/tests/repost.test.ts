import { createPost, getPost } from "../lib/actions/post";
import {
  createRepost,
  undoRepost,
  getRepost,
  getReposts
} from "../lib/actions/repost";
import { prisma } from "../lib/prisma";
import { Post } from "../utils/type";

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

  it("Should increment repost count", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    // Action
    await createRepost(null, postId);
    const res = await getPost(null, postId);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.post?._count?.reposts).toBe(1);
  });

  it("Should decrement repost count", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    const repostId = ((await createRepost(null, postId)) as { repost: Repost })
      ?.repost?.id;

    // Action
    await undoRepost(null, repostId, postId);
    const res = await getPost(null, postId);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.post?._count?.reposts).toBe(0);
  });

  it("Should get reposts of author", async () => {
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
