import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Bookmark, Comment, Post } from "../utils/type";
import { createPostLike, undoPostLike } from "../lib/actions/postLike";
import {
  mutatedBookmarks,
  mutatedPost,
  mutatedPosts
} from "../utils/mutation-helper";

// use this part to control the like and unlike of post
export function usePostLikeMutation({ profileId }: { profileId: string }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id: postId,
      liked
    }: {
      id: string;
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

    onMutate: async ({ id: postId, liked }: { id: string; liked: boolean }) => {
      // Stop ongoing queries from overwriting our optimistic update
      await queryClient.cancelQueries({
        queryKey: [postId]
      });

      await queryClient.cancelQueries({
        queryKey: queryKeys.currentPosts
      });

      // Save current cache values for rollback
      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.postDetails(postId as string)
      );

      const previousPosts = queryClient.getQueryData<Post[]>(
        queryKeys.currentPosts
      );

      const previousBookmarks = queryClient.getQueryData<Bookmark[]>(
        queryKeys.bookmarks
      );

      const previousPostsLikedByMe = queryClient.getQueryData<Post[]>(
        queryKeys.postsLikedByMe
      );

      queryClient.setQueryData<Post>(queryKeys.currentPost, (post) => {
        if (!post) return post;

        return mutatedPost({
          post,
          actionKey: "likes",
          actionDone: liked
        });
      });

      queryClient.setQueryData<Post[]>(queryKeys.currentPosts, (posts) => {
        if (!posts) return posts;

        return mutatedPosts({
          posts,
          postId,
          actionKey: "likes",
          actionDone: liked
        });
      });

      queryClient.setQueryData<Bookmark[]>(queryKeys.bookmarks, (bookmarks) => {
        if (!bookmarks) return bookmarks;

        return mutatedBookmarks({
          bookmarks,
          actionDone: liked,
          actionKey: "likes",
          postId
        });
      });

      queryClient.setQueryData<Post[]>(queryKeys.postsLikedByMe, (posts) => {
        if (!posts) return posts;

        return posts.filter((post) => post?.id !== postId);
      });

      // This is passed to onError
      return {
        previousPost,
        previousPosts,
        previousBookmarks,
        previousPostsLikedByMe
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(queryKeys.currentPost, context.previousPost);

      queryClient.setQueryData(
        queryKeys.postsLikedByMe,
        context.previousPostsLikedByMe
      );

      // Roll back home feed
      queryClient.setQueryData(queryKeys.currentPosts, context.previousPosts);

      queryClient.setQueryData(queryKeys.bookmarks, context.previousBookmarks);
    },

    // Runs after success OR failure
    onSettled: (_data, _error, { id: postId }: { id: string }) => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: [postId]
      });

      // Mark home feed as stale and refetch if active
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPosts
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.bookmarks
      });
    }
  });
}
