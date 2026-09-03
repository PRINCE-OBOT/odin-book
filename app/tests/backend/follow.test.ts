import { createUser } from "../../lib/auth/signup";
import { prisma } from "@/app/lib/prisma";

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

describe("Follow", () => {
  beforeEach(async () => {
    const user = await createUser({
      id: "user-id",
      email: "john@example.com",
      username: "john123",
      name: "John",
      password: "123"
    });
  });

  it("Should increment followingCount for `user-id` and increment followerCount for `user-id-two`", async () => {
    // Arrange
    const followingId = (
      await createUser({
        id: "user-id-two",
        email: "grace@example.com",
        username: "grace123",
        name: "grace",
        password: "123"
      })
    ).id;

    const fn = await import("../../lib/actions/follow");

    // Action
    await fn.createFollow(null, { followingId });

    const userIdFollowingsRes = await fn.getFollowings(null);
    const userIdFollowersRes = await fn.getFollowers(null);

    vi.doMock("@/auth", () => ({
      auth: vi.fn().mockResolvedValue({
        user: {
          id: "user-id-two",
          email: "grace@example.com"
        }
      })
    }));

    vi.resetModules();

    const fn2 = await import("../../lib/actions/follow");
    const userIdTwoFollowingRes = await fn2.getFollowings(null);
    const userIdTwoFollowersRes = await fn2.getFollowers(null);

    // Assert
    expect(userIdFollowingsRes.followings).toHaveLength(1);
    expect(userIdFollowersRes.followers).toHaveLength(0);

    expect(userIdTwoFollowingRes.followings).toHaveLength(0);
    expect(userIdTwoFollowersRes.followers).toHaveLength(1);
  });

  it("Should decrement followingCount for `user-id` and decrement followerCount for `user-id-two`", async () => {
    // Arrange
    const followingId = (
      await createUser({
        id: "user-id-two",
        email: "grace@example.com",
        username: "grace123",
        name: "grace",
        password: "123"
      })
    ).id;

    const fn = await import("../../lib/actions/follow");

    // Action
    const followId = (
      (await fn.createFollow(null, { followingId })) as {
        follow: { id: string };
      }
    ).follow.id;
    await fn.undoFollow(null, followId);

    const userIdFollowingsRes = await fn.getFollowings(null);
    const userIdFollowersRes = await fn.getFollowers(null);

    vi.doMock("@/auth", () => ({
      auth: vi.fn().mockResolvedValue({
        user: {
          id: "user-id-two",
          email: "grace@example.com"
        }
      })
    }));

    vi.resetModules();

    const fn2 = await import("../../lib/actions/follow");
    const userIdTwoFollowingRes = await fn2.getFollowings(null);
    const userIdTwoFollowersRes = await fn2.getFollowers(null);

    // Assert
    expect(userIdFollowingsRes.followings).toHaveLength(0);
    expect(userIdFollowersRes.followers).toHaveLength(0);

    expect(userIdTwoFollowingRes.followings).toHaveLength(0);
    expect(userIdTwoFollowersRes.followers).toHaveLength(0);
  });
});
