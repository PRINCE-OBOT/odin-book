import { PostLike } from "@/prisma/generated/prisma/client";
import { createPost, deletePost, getPost, getPosts } from "../lib/actions/post";
import { createPostLike, undoPostLike } from "../lib/actions/postLike";
import {
  createRepost,
  undoRepost,
  getRepost,
  getReposts
} from "../lib/actions/repost";
import { prisma } from "../lib/prisma";
import type { Post } from "../utils/type";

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

  it("Should increment post like count", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    // Action
    await createPostLike(null, postId);
    const res = await getPost(null, postId);

    // Assert
    expect((res as Res).success).toBeTruthy();
    expect((res as { post: Post })?.post?.likeCount).toBe(1);
  });

  it.only("Should decrement post like count", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    const postLikeId = ((await createPostLike(null, postId)) as {postLike: PostLike})?.postLike.id;
    
    // Action
    await undoPostLike(null, postLikeId, postId);
    const res = await getPost(null, postId);

    // Assert
    expect((res as Res).success).toBeTruthy();
    expect((res as { post: Post })?.post?.likeCount).toBe(0);
  });
});
