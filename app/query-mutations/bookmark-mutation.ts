import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Bookmark, Comment, Post } from "../utils/type";
import { createRepost, undoRepost } from "../lib/actions/repost";
import { createBookmark, undoBookmark } from "../lib/actions/bookmark";
import { authorObj, obj } from "../page";

interface BookmarkProps {
  id: string;
  authorId: string;
  postId: string;
  createdAt: Date;
  post: {
    id: string;
    caption: string;
    author: {
      id: string;
      username: string;
      email: string;
      name: string;
      bio: null;
      coverImgUrl: string;
    };
  };
}

export const bookmark = {
  id: "cmvhwbb530001h0vnkzstbmtx",
  authorId: "user-id",
  postId: "cmvhwbb4q0000h0vnrmpd6f95",
  createdAt: new Date("2026-10-21T09:14:22.887Z"),
  post: {
    id: "0",
    caption: `The rapid growth of cloud computing has transformed the way organizations store, manage, and secure their data\A company must carefully evaluate potential risks such as data breaches,`,
    author: {
      id: "user-id-two",
      username: "grace123",
      email: "grace@example.com",
      name: "grace",
      bio: null,
      coverImgUrl: "/shoe_belt_trouser.jpg",
      profileImgUrl: "/shoe_belt_trouser.jpg",
      passwordHash:
        "$2b$10$0Wxn8sdZqDRrxXxmdizbS.tYYqXYjdJNj3irTcEQfj/fIqBML.o16",
      createdAt: new Date("2026-09-25T14:07:39.195Z"),
      emailVerified: null,
      image: null,
      posts: [{ post: "one" }],
      followers: [],
      _count: { followers: 0, followings: 1 },
      conversationParticipants: [
        {
          userId: "user-id-two",
          conversationId: "cmuuagmk40000bqvnjga5uw0r"
        }
      ]
    },
    createdAt: new Date(),
    authorId: "",
    mediaUrl: "/shoe_belt_trouser.jpg",
    mediaType: "",
    comments: [
      {
        id: "cmuba8lgg0001xbvn4hug19v3",
        content: "Test comment",
        authorId: "user-id",
        postId: "cmuba8lg70000xbvnsew0266l",
        createdAt: "2026-09-21T13:30:05.344Z",
        likes: [{ id: crypto.randomUUID }],
        _count: {
          likes: 3
        },
        author: {
          id: "user-id",
          username: "john123",
          email: "john@example.com",
          name: "John",
          bio: null,
          coverImgUrl: null,
          profileImgUrl: "/shoe_belt_trouser.jpg",
          passwordHash:
            "$2b$10$3LROeGpYhZCBzovjOE7Ybeb8LyvaOoZX.n6SZV6pgVjXVvebpGwoO",
          createdAt: new Date("2026-09-27T00:51:11.391Z"),
          emailVerified: null,
          image: null,
          conversationParticipants: [
            {
              userId: "user-id-two",
              conversationId: "cmuuagmk40000bqvnjga5uw0r"
            }
          ]
        }
      },
      {
        id: "cmuba8lgg0001xbvn4hug19v",
        content: "Test comment",
        authorId: "user-id",
        postId: "cmuba8lg70000xbvnsew0266l",
        createdAt: "2026-09-21T13:30:05.344Z",
        likes: [{ id: crypto.randomUUID }],
        _count: {
          likes: 3
        },
        author: {
          id: "user-id",
          username: "john123",
          email: "john@example.com",
          name: "John",
          bio: null,
          coverImgUrl: null,
          profileImgUrl: "/shoe_belt_trouser.jpg",
          passwordHash:
            "$2b$10$3LROeGpYhZCBzovjOE7Ybeb8LyvaOoZX.n6SZV6pgVjXVvebpGwoO",
          createdAt: new Date("2026-09-27T00:51:11.391Z"),
          emailVerified: null,
          image: null,
          conversationParticipants: [
            {
              userId: "user-id-two",
              conversationId: "cmuuagmk40000bqvnjga5uw0r"
            }
          ]
        }
      },
      {
        id: "cmuba8lgg0001xbvn4hug19",
        content: "Test comment",
        authorId: "user-id",
        postId: "cmuba8lg70000xbvnsew0266l",
        createdAt: "2026-09-21T13:30:05.344Z",
        likes: [{ id: crypto.randomUUID }],
        _count: {
          likes: 3
        },
        author: {
          id: "user-id",
          username: "john123",
          email: "john@example.com",
          name: "John",
          bio: null,
          coverImgUrl: null,
          profileImgUrl: "/shoe_belt_trouser.jpg",
          passwordHash:
            "$2b$10$3LROeGpYhZCBzovjOE7Ybeb8LyvaOoZX.n6SZV6pgVjXVvebpGwoO",
          createdAt: new Date("2026-09-27T00:51:11.391Z"),
          emailVerified: null,
          image: null,
          conversationParticipants: [
            {
              userId: "user-id-two",
              conversationId: "cmuuagmk40000bqvnjga5uw0r"
            }
          ]
        }
      },
      {
        id: "cmuba8lgg0001xbvn4hug1",
        content: "Test comment",
        authorId: "user-id",
        postId: "cmuba8lg70000xbvnsew0266l",
        createdAt: "2026-09-21T13:30:05.344Z",
        likes: [{ id: crypto.randomUUID }],
        _count: {
          likes: 3
        },
        author: {
          id: "user-id-two",
          username: "grace123",
          email: "grace@example.com",
          name: "grace",
          bio: null,
          coverImgUrl: "/shoe_belt_trouser.jpg",
          profileImgUrl: "/shoe_belt_trouser.jpg",
          passwordHash:
            "$2b$10$0Wxn8sdZqDRrxXxmdizbS.tYYqXYjdJNj3irTcEQfj/fIqBML.o16",
          createdAt: new Date("2026-09-25T14:07:39.195Z"),
          emailVerified: null,
          image: null,
          posts: [{ post: "one" }],
          followers: [],
          _count: { followers: 0, followings: 1 },
          conversationParticipants: [
            {
              userId: "user-id-two",
              conversationId: "cmuuagmk40000bqvnjga5uw0r"
            }
          ]
        }
      }
    ],
    bookmarks: [{ id: crypto.randomUUID() }],
    likes: [{ id: crypto.randomUUID() }],
    reposts: [{ id: crypto.randomUUID() }],
    _count: {
      comments: 4,
      likes: 1,
      reposts: 1,
      bookmarks: 1
    }
  }
};

export const bookmarks: BookmarkProps[] = [];

export function useBookmarkMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      const posts = queryClient.getQueryData<Post[]>(queryKeys.currentPosts);

      const post =
        posts?.find((post) => post.id === postId) ||
        queryClient.getQueryData<Post>(queryKeys.currentPost);

      if (!post) return;

      if (post.bookmarks.length > 0) {
        bookmarks.push(bookmark);
        // const response = await createBookmark(null, postId);
        // if (!response.success) {
        //   throw new Error(response?.error?.message, response.error);
        // }
        // return response;
      } else {
        // const response = await undoBookmark(null, postId);
        // if (!response.success) {
        //   throw new Error(response.error?.message, response.error);
        // }
        // return response;
      }
    },

    onMutate: async (postId: string) => {
      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.currentPost
      });

      // Save current cache values for rollback
      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.currentPost
      );

      const previousPosts = queryClient.getQueryData<Post[]>(
        queryKeys.currentPosts
      );

      const previousComment = queryClient.getQueryData<Comment[]>(
        queryKeys.currentComment
      );

      const previousBookmarks = queryClient.getQueryData<Bookmark[]>(
        queryKeys.bookmarks
      );

      queryClient.setQueryData<Comment>(queryKeys.currentComment, (old) => {
        if (!old) return old;

        const post = old.post;

        if (post.bookmarks.length > 0) {
          return {
            ...old,
            post: {
              ...post,
              _count: {
                ...post._count,
                bookmarks: post._count.bookmarks - 1
              },
              bookmarks: []
            }
          };
        } else {
          return {
            ...old,
            post: {
              ...post,
              bookmarks: [{ id: crypto.randomUUID() }],
              _count: {
                ...post._count,
                bookmarks: post._count.bookmarks + 1
              }
            }
          };
        }
      });

      // Optimistically update the post detail
      queryClient.setQueryData<Post>(queryKeys.currentPost, (old) => {
        if (!old) return old;

        if (old.bookmarks.length > 0) {
          return {
            ...old,
            _count: {
              ...old._count,
              bookmarks: old._count.bookmarks - 1
            },
            bookmarks: []
          };
        } else {
          return {
            ...old,
            _count: {
              ...old._count,
              bookmarks: old._count.bookmarks + 1
            },
            bookmarks: [{ id: crypto.randomUUID() }]
          };
        }
      });

      // Optimistically update the home feed - if updated useQuery runs and update the post data in components
      queryClient.setQueryData<Post[]>(queryKeys.currentPosts, (posts) => {
        if (!posts) return posts;

        return posts.map((post) => {
          if (post.id === postId) {
            if (post.bookmarks.length > 0) {
              return {
                ...post,
                _count: {
                  ...post._count,
                  bookmarks: post._count.bookmarks - 1
                },
                bookmarks: []
              };
            } else {
              return {
                ...post,
                _count: {
                  ...post._count,
                  bookmarks: post._count.bookmarks + 1
                },
                bookmarks: [{ id: crypto.randomUUID() }]
              };
            }
          }
          return post;
        });
      });

      queryClient.setQueryData<Bookmark[]>(queryKeys.bookmarks, (bookmarks) => {
        if (!bookmarks) return bookmarks;

        return bookmarks.filter((bookmark) => bookmark.post.id !== postId);
      });

      // This is passed to onError
      return {
        previousPost,
        previousPosts,
        previousComment,
        previousBookmarks
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(queryKeys.currentPost, context.previousPost);

      // Roll back home feed
      queryClient.setQueryData(queryKeys.currentPosts, context.previousPosts);

      queryClient.setQueryData(queryKeys.bookmarks, context.previousBookmarks);

      queryClient.setQueryData(
        queryKeys.currentComment,
        context.previousComment
      );
    },

    // Runs after success OR failure
    onSettled: () => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPost
      });

      // Mark home feed as stale and refetch if active
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPosts
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.bookmarks
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.currentComment
      });
    }
  });
}
