import { undoBookmark } from "../../lib/actions/bookmark";
import { createPost, getPost } from "../../lib/actions/post";
import { createUser } from "../../lib/auth/signup";
import { prisma } from "@/app/lib/prisma";
import { Bookmark } from "../../utils/type";
import { createBookmark, getBookmarks } from "@/app/lib/actions/bookmark";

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

  it("Should create two bookmarks", async () => {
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

    await createBookmark(null, { postId });
    await createBookmark(null, { postId: postIdTwo });

    // Action
    const res = await getBookmarks(null, { bookmarkCursor: "" });

    const bookmarks = res.bookmarksObj?.bookmarks;

    // Assert
    expect(res?.success).toBeTruthy();
    expect(bookmarks).toHaveLength(2);
  });

  it("Should create one bookmark and undo it", async () => {
    // Arrange
    const formData = new FormData();

    formData.set("caption", "Test caption");
    formData.set("media", "");

    const postId = (
      (await createPost(null, formData)) as { post: { id: string } }
    ).post?.id as string;

    // Action
    await createBookmark(null, { postId });
    await undoBookmark(null, { postId });
    const res = await getPost(null, postId);

    // Assert
    expect(res?.success).toBeTruthy();
    expect(res?.post?._count?.bookmarks).toBe(0);
  });
});
