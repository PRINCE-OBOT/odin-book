import { Bookmark } from "./type";

export function mutatedBookmark({
  bookmarks,
  actionDone,
  actionKey,
  postId
}: {
  bookmarks: Bookmark[];
  actionDone: boolean;
  actionKey: "likes" | "reposts";
  postId: string;
}) {
  return bookmarks.map((bookmark) => {
    const post = bookmark.post;

    if (postId === post?.id) {
      if (!post?._count) return;

      const count = post?._count[actionKey];

      if (actionDone) {
        return {
          ...bookmark,
          post: {
            ...post,
            _count: {
              ...post?._count,
              [actionKey]: count - 1
            },
            [actionKey]: []
          }
        };
      } else {
        return {
          ...bookmark,
          post: {
            ...post,
            _count: {
              ...post?._count,
              [actionKey]: count + 1
            },
            [actionKey]: [{ id: crypto.randomUUID() }]
          }
        };
      }
    }
    return bookmark;
  });
}
