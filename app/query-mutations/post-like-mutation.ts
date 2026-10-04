import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Comment, Post } from "../utils/type";
import { createPostLike, undoPostLike } from "../lib/actions/postLike";

// use this part to control the like and unlike of post
export function usePostLikeMutation(postId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const posts = queryClient.getQueryData<Post[]>(queryKeys.currentPosts);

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

      queryClient.setQueryData<Comment>(queryKeys.currentComment, (old) => {
        if (!old) return old;

        const post = old.post;

        if (post.likes.length > 0) {
          
          return {
            ...old,
            post: {
              ...post,
              _count: {
                ...post._count,
                likes: post._count.likes - 1
              },
              likes: [],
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
        previousPosts,
        previousComment
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(
        queryKeys.postDetails(postId as string),
        context.previousPost
      );

      queryClient.setQueryData(
        queryKeys.currentComment,
        context.previousComment
      );

      // Roll back home feed
      queryClient.setQueryData(queryKeys.currentPosts, context.previousPosts);
    },

    // Runs after success OR failure
    onSettled: () => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: queryKeys.postDetails(postId as string)
      });

      queryClient.invalidateQueries({ queryKey: queryKeys.currentComment });

      // Mark home feed as stale and refetch if active
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPosts
      });
    }
  });
}
