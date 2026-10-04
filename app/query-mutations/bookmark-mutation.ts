import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Comment, Post } from "../utils/type";
import { createRepost, undoRepost } from "../lib/actions/repost";
import { undoBookmark } from "../lib/actions/bookmark";

// use this part to control the like and unlike of post
export function useBookmarkMutation(postId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // const posts = queryClient.getQueryData<Post[]>(queryKeys.currentPost);
      // if (!posts) return;
      // const post = posts.find((post) => post.id === postId);
      // if (!post) return;
      // if (post.bookmarks.length > 0) {
      //   const response = await undoBookmark(null, postId);
      //   if (!response.success) {
      //     throw new Error(response.error?.message, response.error);
      //   }
      //   return response;
      // } else {
      //   const response = await createRepost(null, postId);
      //   if (!response.success) {
      //     throw new Error(response?.error?.message, response.error);
      //   }
      //   return response;
      // }
    },

    onMutate: async () => {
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

      // This is passed to onError
      return {
        previousPost,
        previousPosts,
        previousComment
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(queryKeys.currentPost, context.previousPost);

      // Roll back home feed
      queryClient.setQueryData(queryKeys.currentPosts, context.previousPosts);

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
        queryKey: queryKeys.currentComment
      });
    }
  });
}
