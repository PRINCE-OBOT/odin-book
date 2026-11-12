import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Comment, Post } from "../utils/type";
import { createPostLike, undoPostLike } from "../lib/actions/postLike";
import { createCommentLike, undoCommentLike } from "../lib/actions/commentLike";

// use this part to control the like and unlike of post
export function useCommentLikeMutation({ postId }: { postId: string }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id: commentId,
      liked,
      authorId
    }: {
      id: string;
      liked: boolean;
      authorId: string;
    }) => {
      if (liked) {
        const response = await undoCommentLike(null, { commentId, postId });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      } else {
        const response = await createCommentLike(null, {
          commentId,
          to_id: authorId,
          postId
        });

        if (!response.success) {
          throw new Error(response?.error?.message, response.error);
        }

        return response;
      }
    },

    onMutate: async ({ id: commentId, liked }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.comments(postId)
      });

      await queryClient.cancelQueries({
        queryKey: queryKeys.comment(commentId)
      });

      const previousComments = queryClient.getQueryData<Comment>(
        queryKeys.comments(postId)
      );

      const previousComment = queryClient.getQueryData<Comment>(
        queryKeys.comment(commentId)
      );

      queryClient.setQueryData<Comment[]>(
        queryKeys.comments(postId),
        (comments) => {
          if (!comments) return comments;

          return comments.map((comment) => {
            if (comment.id === commentId) {
              if (liked) {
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
          });
        }
      );

      queryClient.setQueryData<Comment>(
        queryKeys.comment(commentId),
        (comment) => {
          if (!comment) return comment;

          if (liked) {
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
        }
      );

      // This is passed to onError
      return {
        previousComments,
        previousComment
      };
    },

    // Server request failed
    onError: (_error, { id: commentId }, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(
        queryKeys.comments(postId),
        context.previousComments
      );

      queryClient.setQueryData(
        queryKeys.comment(commentId),
        context.previousComment
      );
    },

    // Runs after success OR failure
    onSettled: (_data, _error, { id: commentId }) => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: queryKeys.comments(postId)
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.comment(commentId)
      });
    }
  });
}
