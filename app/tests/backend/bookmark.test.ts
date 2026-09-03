import {
  createBookmark,
  getBookmarks,
  undoBookmark
} from "../../lib/actions/bookmark";
import { createPost, getPost } from "../../lib/actions/post";
import { createUser } from "../../lib/auth/signup";
import { prisma } from "@/app/lib/prisma";
import { Bookmark } from "../../utils/type";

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
    await createUser({
      id: "user-id",
      email: "john@example.com",
      username: "john123",
      name: "John",
      password: "123"
    });
  });

  it("Should increment bookmark count", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    // Action
    await createBookmark(null, postId);
    const res = await getPost(null, postId);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.post?._count?.bookmarks).toBe(1);
  });

  it("Should decrement repost count", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    const bookmarkId = (
      (await createBookmark(null, postId)) as { bookmark: Bookmark }
    )?.bookmark?.id;

    // Action
    await undoBookmark(null, bookmarkId, postId);
    const res = await getPost(null, postId);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.post?._count?.bookmarks).toBe(0);
  });

  it("Should bookmarks of user", async () => {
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

    await createBookmark(null, postId);
    await createBookmark(null, postIdTwo);

    // Action
    const res = await getBookmarks(null);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.bookmarks).toHaveLength(2);
  });
});
