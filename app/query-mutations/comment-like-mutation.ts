import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Comment, Post } from "../utils/type";
import { createPostLike, undoPostLike } from "../lib/actions/postLike";
import { createCommentLike, undoCommentLike } from "../lib/actions/commentLike";

// use this part to control the like and unlike of post
export function useCommentLikeMutation(postId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (commentId: string) => {
      return;

      const comment = queryClient.getQueryData<Comment>(
        queryKeys.currentComment
      );

      if (!comment) return;

      if (comment.likes.length > 0) {
        const response = await undoCommentLike(null, { commentId });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      } else {
        const post = comment.post;

        const response = await createCommentLike(null, {
          commentId,
          postId: post.id,
          to_id: post.authorId
        });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      }
    },

    onMutate: async (commentId: string) => {
      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: queryKeys.currentPost
      });

      // Save current cache values for rollback
      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.currentPost
      );

      const previousComment = queryClient.getQueryData<Post>(
        queryKeys.currentComment
      );

      // Optimistically update the post detail
      queryClient.setQueryData<Post>(queryKeys.currentPost, (old) => {
        if (!old) return old;

        return {
          ...old,
          comments: old.comments.map((comment) => {
            if (comment.id === commentId) {
              if (comment.likes.length > 0) {
                return {
                  ...comment,
                  _count: {
                    ...comment._count,
                    likes: comment._count.likes - 1
                  },
                  likes: []
                };
              }
              return {
                ...comment,
                _count: {
                  ...comment._count,
                  likes: comment._count.likes + 1
                },
                likes: [{ id: crypto.randomUUID() }]
              };
            }

            return comment;
          })
        };
      });

      queryClient.setQueryData<Comment>(queryKeys.currentComment, (comment) => {
        if (!comment) return comment;

        if (comment.likes.length > 0) {
          return {
            ...comment,
            _count: {
              ...comment._count,
              likes: comment._count.likes - 1
            },
            likes: []
          };
        } else {
          return {
            ...comment,
            _count: {
              ...comment._count,
              likes: comment._count.likes + 1
            },
            likes: [{ id: crypto.randomUUID() }]
          };
        }
      });

      // This is passed to onError
      return {
        previousPost,
        previousComment
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(
        queryKeys.currentPost,

        context.previousPost
      );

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

      queryClient.invalidateQueries({
        queryKey: queryKeys.currentComment
      });
    }
  });
}
