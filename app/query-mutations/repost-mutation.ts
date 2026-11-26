import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/app/utils/helper";
import { Bookmark, Comment, Post } from "../utils/type";
import { createPostLike, undoPostLike } from "../lib/actions/postLike";
import { createRepost, toggleRepost, undoRepost } from "../lib/actions/repost";
import {
  cancelPostQueries,
  getPreviousPosts,
  mutatedBookmarks,
  mutatedPost,
  mutatedPosts,
  setCurrentPosts,
  setPreviousPosts
} from "../utils/mutation-helper";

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

      await cancelPostQueries({ queryClient });

      // Save current cache values for rollback
      const previousPost = queryClient.getQueryData<Post>(
        queryKeys.currentPost
      );

      const queryPreviousPosts = getPreviousPosts({ queryClient });

      const previousBookmarks = queryClient.getQueryData<Bookmark[]>(
        queryKeys.bookmarks
      );

      const previousPostsRepostedByMe = queryClient.getQueryData<Post[]>(
        queryKeys.repostedByMe
      );

      queryClient.setQueryData<Post>(queryKeys.currentPost, (post) => {
        if (!post) return post;

        return mutatedPost({
          post,
          actionKey: "reposts",
          actionDone: reposted
        });
      });

      setCurrentPosts({
        queryClient,
        postId,
        actionKey: "reposts",
        actionDone: reposted
      });

      queryClient.setQueryData<Bookmark[]>(queryKeys.bookmarks, (bookmarks) => {
        if (!bookmarks) return bookmarks;

        return mutatedBookmarks({
          bookmarks,
          actionDone: reposted,
          actionKey: "reposts",
          postId
        });
      });

      queryClient.setQueryData<Post[]>(queryKeys.repostedByMe, (posts) => {
        if (!posts) return posts;

        return posts.filter((post) => post?.id !== postId);
      });

      // This is passed to onError
      return {
        ...queryPreviousPosts,
        previousPost,
        previousBookmarks,
        previousPostsRepostedByMe
      };
    },

    // Server request failed
    onError: (_error, _variables, context) => {
      if (!context) return;

      // Roll back detail
      queryClient.setQueryData(queryKeys.currentPost, context.previousPost);

      // Roll back home feed
      setPreviousPosts({ queryClient, context });

      queryClient.setQueryData(
        queryKeys.repostedByMe,
        context.previousPostsRepostedByMe
      );

      queryClient.setQueryData(queryKeys.bookmarks, context.previousBookmarks);
    },

    // Runs after success OR failure
    onSettled: () => {
      // Mark detail as stale and refetch if active(active means, data is used on the screen or when visit again)
      queryClient.invalidateQueries({
        queryKey: queryKeys.currentPost
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.bookmarks
      });
    }
  });
}
