import { Bookmark, Post } from "./type";

export function mutatedBookmarks({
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
      if (actionDone) {
        return {
          ...bookmark,
          post: {
            ...post,
            _count: {
              ...post?._count,
              [actionKey]: post?._count?.[actionKey]! - 1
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
              [actionKey]: post?._count?.[actionKey]! + 1
            },
            [actionKey]: [{ id: crypto.randomUUID() }]
          }
        };
      }
    }
    return bookmark;
  });
}

export function mutatedPosts({
  posts,
  actionDone,
  actionKey,
  postId
}: {
  posts: Post[];
  actionDone: boolean;
  actionKey: "likes" | "reposts" | "bookmarks";
  postId: string;
}) {
  return posts.map((post) => {
    if (post.id === postId) {
      if (actionDone) {
        return {
          ...post,
          _count: {
            ...post._count,
            [actionKey]: post?._count?.[actionKey]! - 1
          },
          [actionKey]: []
        };
      } else {
        return {
          ...post,
          _count: {
            ...post._count,
            [actionKey]: post?._count?.[actionKey]! + 1
          },
          [actionKey]: [{ id: crypto.randomUUID() }]
        };
      }
    }
    return post;
  });
}

export function mutatedPost({
  post,
  actionDone,
  actionKey
}: {
  post: Post;
  actionDone: boolean;
  actionKey: "likes" | "reposts" | "bookmarks";
}) {
  if (actionDone) {
    return {
      ...post,
      _count: {
        ...post._count,
        [actionKey]: post?._count?.[actionKey]! - 1
      },
      [actionKey]: []
    };
  }
  return {
    ...post,
    _count: {
      ...post._count,
      [actionKey]: post?._count?.[actionKey]! + 1
    },
    [actionKey]: [{ id: crypto.randomUUID() }]
  };
}
