import {
  createBookmark,
  getBookmarks,
  undoBookmark
} from "../lib/actions/bookmark";
import { getFollower, getFollowings } from "../lib/actions/follow";
import { createPost, getPost } from "../lib/actions/post";
import { prisma } from "../lib/prisma";
import { Bookmark } from "../utils/type";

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
    await prisma.user.create({
      data: {
        id: "user-id",
        email: "john@example.com"
      }
    });
  });

  it("Should increment the user following count", async () => {
    // Arrange
    const followingId = (
      await prisma.user.create({
        data: {
          id: "user-id-two",
          email: "grace@example.com"
        }
      })
    ).id;

    // Action
    const fn = await import("../lib/actions/follow");
    await fn.createFollow(null, followingId);

    const res = await getFollowings(null);

    console.log(res.followings)
    expect(res.followings).toHaveLength(1)


    // vi.doMock("@/auth", () => ({
    //   auth: vi.fn().mockResolvedValue({
    //     user: {
    //       id: "user-id-two",
    //       email: "grace@example.com"
    //     }
    //   })
    // }));

    // Resetting the modules ensure that auth in `fn2.createPost` doesn't resolve to the old auth.session.id (user-id) value
    // Hence it use (user-id-two), the new mock resolve value
    // vi.resetModules();

    // const fn2 = await import("../lib/actions/post");
    // await fn2.createPost(null, formDataTwo);

    // // Action
    // const res = await getForYouPosts(null);

    // // Assert
    // expect(res?.success).toBeTruthy();

    // const [post1, post2] = res.posts as { authorId: string }[];

    // expect(post1.authorId).toBe("user-id");
    // expect(post2.authorId).toBe("user-id-two");
  });
});
