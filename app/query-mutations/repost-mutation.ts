import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { postKeys } from "@/app/utils/helper";
import { Post } from "../utils/type";
import { createPostLike, undoPostLike } from "../lib/actions/postLike";
import { createRepost, undoRepost } from "../lib/actions/repost";

// use this part to control the like and unlike of post
export function useRepostMutation(
  postId: string,
  previousPage: "forYou" | "following"
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const posts = queryClient.getQueryData<Post[]>(postKeys[previousPage]());

      // if (!posts) return;

      // const post = posts.find((post) => post.id === postId);

      // if (!post) return;

      // if (post.reposts.length > 0) {
      //   const response = await undoRepost(null, postId);

      //   if (!response.success) {
      //     throw new Error(response?.error?.message, response.error);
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
        queryKey: postKeys.detail({ postId, previousPage })
      });

      await queryClient.cancelQueries({
        queryKey: postKeys[previousPage]()
      });

      // Save current cache values for rollback
      const previousPost = queryClient.getQueryData<Post>(
        postKeys.detail({ postId, previousPage })
      );

      const previousPosts = queryClient.getQueryData<Post[]>(
        postKeys[previousPage]()
      );

      // Optimistically update the post detail
      queryClient.setQueryData<Post>(
        postKeys.detail({ postId, previousPage }),
        (old) => {
          console.log(old)
          if (!old) return old;

          if (old.reposts.length > 0) {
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
        }
      );

      // Optimistically update the home feed - if updated useQuery runs and update the post data in components
      queryClient.setQueryData<Post[]>(postKeys[previousPage](), (posts) => {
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
        previousPosts
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(
        postKeys.detail({ postId, previousPage }),

        context.previousPost
      );

      // Roll back home feed
      queryClient.setQueryData(postKeys[previousPage](), context.previousPosts);
    },

    // Runs after success OR failure
    onSettled: () => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: postKeys.detail({ postId, previousPage })
      });

      // Mark home feed as stale and refetch if active
      queryClient.invalidateQueries({
        queryKey: postKeys[previousPage]()
      });
    }
  });
}
