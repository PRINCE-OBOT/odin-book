import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postKeys } from "@/app/utils/helper";
import { Post } from "../utils/type";

// use this part to control the like and unlike of post
export function usePostLikeMutation(
  postId: string,
  previousPage: "forYou" | "following"
) {
  const queryClient = useQueryClient();

  return useMutation({
    // mutationFn: () => likePost(postId),
    mutationFn: () =>
      new Promise((res, rej) => {
        setTimeout(() => {
          res("");
        }, 3000);
      }),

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
          if (!old) return old;

          return {
            ...old,
            _count: {
              ...old._count,
              likes: old._count.likes + 1
            }
            // likes: [...old.likes, { id: crypto.randomUUID() }]
          };
        }
      );

      // Optimistically update the home feed - if updated useQuery runs and update the post data in components
      queryClient.setQueryData<Post[]>(postKeys[previousPage](), (posts) => {
        if (!posts) return posts;

        return posts.map((post) => {
          if (post.id === postId) {
            if (post.likes.length > 0) {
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
