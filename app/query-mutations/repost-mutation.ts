import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Comment, Post } from "../utils/type";
import { createPostLike, undoPostLike } from "../lib/actions/postLike";
import { createRepost, toggleRepost, undoRepost } from "../lib/actions/repost";

// use this part to control the like and unlike of post
export function useRepostMutation({ profileId }: { profileId: string }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      postId,
      reposted
    }: {
      postId: string;
      reposted: boolean;
    }) => {
      if (reposted) {
        const response = await undoRepost(null, { postId, profileId });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      } else {
        const response = await createRepost(null, { postId, profileId });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      }
    },

    onMutate: async ({
      postId,
      reposted
    }: {
      postId: string;
      reposted: boolean;
    }) => {
      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.currentPost
      });

      await queryClient.cancelQueries({
        queryKey: queryKeys.currentPosts
      });

      // Save current cache values for rollback
      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.currentPosts
      );

      const previousPosts = queryClient.getQueryData<Post[]>(
        queryKeys.currentPosts
      );

      const previousComment = queryClient.getQueryData<Comment[]>(
        queryKeys.currentComment
      );

      // Optimistically update the post detail
      queryClient.setQueryData<Post>(queryKeys.currentPost, (old) => {
        if (!old) return old;

        if (reposted) {
          return {
            ...old,
            _count: {
              ...old._count,
              reposts: old._count.reposts - 1
            },
            reposts: []
          };
        } else {
          return {
            ...old,
            _count: {
              ...old._count,
              reposts: old._count.reposts + 1
            },
            reposts: [{ id: crypto.randomUUID() }]
          };
        }
      });

      queryClient.setQueryData<Comment>(queryKeys.currentComment, (old) => {
        if (!old) return old;

        const post = old.post;

        if (reposted) {
          return {
            ...old,
            post: {
              ...post,
              _count: {
                ...post._count,
                reposts: post._count.reposts - 1
              },
              reposts: []
            }
          };
        } else {
          return {
            ...old,
            post: {
              ...post,
              reposts: [{ id: crypto.randomUUID() }],
              _count: {
                ...post._count,
                reposts: post._count.reposts + 1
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
            if (post.reposts.length > 0) {
              return {
                ...post,
                _count: {
                  ...post._count,
                  reposts: post._count.reposts - 1
                },
                reposts: []
              };
            } else {
              return {
                ...post,
                _count: {
                  ...post._count,
                  reposts: post._count.reposts + 1
                },
                reposts: [{ id: crypto.randomUUID() }]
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
      console.log("joklo");
      // Roll back home feed
      queryClient.setQueryData(queryKeys.currentPosts, context.previousPosts);
    },

    // Runs after success OR failure
    onSettled: () => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPost
      });

      // Mark home feed as stale and refetch if active
      // queryClient.invalidateQueries({
      //   queryKey: queryKeys.currentPosts
      // });

      console.log(queryKeys.currentPosts);
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentComment
      });
    }
  });
}
