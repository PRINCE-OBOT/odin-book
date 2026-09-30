import { editProfile, getProfile } from "../../lib/actions/profile";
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
  cacheTag: vi.fn()
}));

describe("Edit Profile", () => {
  it("Should update user profile name from John to Fred", async () => {
    // Arrange
    const user = await createUser({
      id: "user-id",
      email: "john@example.com",
      username: "john123",
      name: "John",
      password: "123"
    });

    const formData = new FormData();
    const fiveMB = 5 * 1024 * 1024;
    formData.set("name", "Fred");
    formData.set(
      "bio",
      "I will try to always pull the string, I want to continue reading the great book, the bible"
    );
    formData.set(
      "profileImg",
      new File([new Uint8Array(fiveMB)], "img.png", {
        type: "image/png"
      })
    );
    formData.set(
      "coverImg",
      new File([new Uint8Array(fiveMB)], "img2.png", { type: "image/png" })
    );

    // Action
    await editProfile(null, formData);
    const name = (
      (await getProfile(null, "john123")) as { user: { name: string } }
    ).user.name;

    // console.log(await getProfile(null, "john123"));

    // Assert
    expect(user.name).toBe("John");
    expect(name).toBe("Fred");
  });
});
