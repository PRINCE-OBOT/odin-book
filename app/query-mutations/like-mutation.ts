import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { postKeys } from "@/app/utils/helper";
import { Post } from "../utils/type";
import { createPostLike, undoPostLike } from "../lib/actions/postLike";

// use this part to control the like and unlike of post
export function usePostLikeMutation(
  postId: string,
  previousPage: "forYou" | "following"
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const posts = queryClient.getQueryData<Post[]>(postKeys[previousPage]());

      /* 
      Whether a post is like from the post detail or in the post list card
      this post list manages how it is been updated in the db

      not including post detail, because in some case 
      the post may not be open thus the query key will not be provided to use to check the condition of the post whether to like or unlike

      but the post list is always available, so it handles it
      */

      // if (!posts) return;

      // const post = posts.find((post) => post.id === postId);

      // if (!post) return;

      // if (post.likes.length > 0) {
      //   const response = await undoPostLike(null, postId);

      //   if (!response.success) {
      //     throw new Error(response?.error?.message, response.error);
      //   }

      //   return response;
      // } else {
      //   const response = await createPostLike(null, {
      //     postId,
      //     to_id: post.authorId
      //   });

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
          
          if (!old) return old;
          
          
          if (old.likes.length > 0) {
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


// page render with a place holder data
// how query key has not previous page postid
// so what does it update to now like, 
// that it make it okay to update the like
// or is the obj gotten already