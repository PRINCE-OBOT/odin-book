import { createPost } from "../lib/actions/auth/post";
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

  it("Should create post", async () => {
    const formData = new FormData();
    const fiveMB = 5 * 1024 * 1024;

    formData.set("caption", "Test caption");
    formData.set(
      "media",
      new File([new Uint8Array(fiveMB)], "test.png", { type: "image/png" })
    );

    const res = await createPost(null, formData);

    expect(res).toEqual({
      success: true,
      post: expect.objectContaining({
        caption: "Test caption",
        mediaUrl: "http://foo.png",
        mediaType: "image/png"
      })
    });
  });
});
