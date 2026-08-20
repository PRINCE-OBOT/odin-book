import { createPost, deletePost, updatePost } from "../lib/actions/post";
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

describe("Create Post", () => {
  beforeEach(async () => {
    await prisma.user.create({
      data: {
        id: "user-id",
        email: "john@example.com"
      }
    });
  });

  it("Should update a post after creation", async () => {
    const formData = new FormData();
    const fiveMB = 5 * 1024 * 1024;

    formData.set("caption", "Test caption");
    formData.set(
      "media",
      new File([new Uint8Array(fiveMB)], "test.png", { type: "image/png" })
    );
    const res = await createPost(null, formData);
    const postId = (res as { post: { id: string } }).post?.id as string;
    formData.set("caption", "Test caption Updated");

    const updateRes = await updatePost(postId, null, formData);

    expect(updateRes).toEqual({
      success: true,
      post: expect.objectContaining({
        caption: "Test caption Updated",
        mediaUrl: "http://foo.png",
        mediaType: "image/png"
      })
    });
  });

  it.only("Should delete a post after creation", async () => {
    const formData = new FormData();
    const fiveMB = 5 * 1024 * 1024;

    formData.set("caption", "Test caption");
    formData.set(
      "media",
      new File([new Uint8Array(fiveMB)], "test.png", { type: "image/png" })
    );
    const res = await createPost(null, formData);
    const postId = (res as { post: { id: string } }).post?.id as string;

    const deleteRes = await deletePost(null, postId);

    expect(deleteRes.success).toBeTruthy();
  });
});
