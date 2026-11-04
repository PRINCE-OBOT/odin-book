import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Comment, Post } from "../utils/type";
import {
  createPostLike,
  togglePostLike,
  undoPostLike
} from "../lib/actions/postLike";

// use this part to control the like and unlike of post
export function usePostLikeMutation({ profileId }: { profileId: string }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      postId,
      liked
    }: {
      postId: string;
      liked: boolean;
    }) => {
      if (liked) {
        const response = await undoPostLike(null, { postId, profileId });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      } else {
        const response = await createPostLike(null, { postId, profileId });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      }
    },

    onMutate: async ({ postId, liked }: { postId: string; liked: boolean }) => {
      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.postDetails(postId as string)
      });

      // Save current cache values for rollback
      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.postDetails(postId as string)
      );

      const previousPosts = queryClient.getQueryData<Post[]>(
        queryKeys.currentPosts
      );

      const previousComment = queryClient.getQueryData<Comment[]>(
        queryKeys.currentComment
      );

      // Optimistically update the post detail
      queryClient.setQueryData<Post>(
        queryKeys.postDetails(postId as string),
        (old) => {
          if (!old) return old;

          if (liked) {
            return {
              ...old,
              _count: {
                ...old._count,
                likes: old._count.likes - 1
              },
              likes: []
            };
          } else {
            return {
              ...old,
              _count: {
                ...old._count,
                likes: old._count.likes + 1
              },
              likes: [{ id: crypto.randomUUID() }]
            };
          }
        }
      );

      queryClient.setQueryData<Comment>(queryKeys.currentComment, (old) => {
        if (!old) return old;

        const post = old.post;

        if (liked) {
          return {
            ...old,
            post: {
              ...post,
              _count: {
                ...post._count,
                likes: post._count.likes - 1
              },
              likes: []
            }
          };
        } else {
          return {
            ...old,
            post: {
              ...post,
              likes: [{ id: crypto.randomUUID() }],
              _count: {
                ...post._count,
                likes: post._count.likes + 1
              }
            }
          };
        }
      });

      // Optimistically update the home feed - if updated useQuery runs and update the post data in components
      queryClient.setQueryData<Post[]>(queryKeys.currentPosts, (posts) => {
        if (!posts) return posts;

        return posts.map((post) => {
          if (post.id === postId) {
            if (liked) {
              return {
                ...post,
                _count: {
                  ...post._count,
                  likes: post._count.likes - 1
                },
                likes: []
              };
            } else {
              return {
                ...post,
                _count: {
                  ...post._count,
                  likes: post._count.likes + 1
                },
                likes: [{ id: crypto.randomUUID() }]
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

      queryClient.setQueryData(
        queryKeys.currentComment,
        context.previousComment
      );

      // Roll back home feed
      queryClient.setQueryData(queryKeys.currentPosts, context.previousPosts);
    },

    // Runs after success OR failure
    onSettled: (_data, _error) => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPost
      });

      queryClient.invalidateQueries({ queryKey: queryKeys.currentComment });

      // Mark home feed as stale and refetch if active
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPosts
      });
    }
  });
}
